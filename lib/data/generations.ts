import type { SupabaseClient } from "@supabase/supabase-js";
import type { Generation, Member } from "@/lib/types";
import { fileHash } from "@/lib/nai/hash";
import { cleanModel, readDims, readNaiMeta } from "@/lib/nai/png-meta";
import { dateParts } from "@/lib/dates";

const BUCKET = "generations";
/** Signed URLs are short-lived; the grid refetches them on load. */
const SIGNED_URL_TTL = 60 * 60;

export type Row = {
  id: string;
  user_id: string;
  storage_path: string;
  content_hash: string;
  prompt: string | null;
  char_prompts: string[] | null;
  negative: string | null;
  model: string | null;
  sampler: string | null;
  steps: number | null;
  guidance: number | null;
  scheduler: string | null;
  seed: number | null;
  width: number | null;
  height: number | null;
  tags: string[] | null;
  favorite: boolean;
  taken_at: string;
};

function rowToGeneration(row: Row, url: string | null): Generation {
  const d = new Date(row.taken_at);
  const { dateKey, dateLabel, timeLabel, time } = dateParts(d);

  return {
    id: row.id,
    userId: row.user_id,
    storagePath: row.storage_path,
    hash: row.content_hash,
    url,
    prompt: row.prompt || "",
    charPrompts: row.char_prompts || [],
    negative: row.negative || "",
    model: row.model || "",
    sampler: row.sampler || "",
    steps: row.steps,
    guidance: row.guidance,
    scheduler: row.scheduler || "",
    seed: row.seed,
    width: row.width,
    height: row.height,
    tags: row.tags || [],
    favorite: row.favorite,
    takenAt: row.taken_at,
    dateKey,
    dateLabel,
    timeLabel,
    time,
  };
}

/**
 * Every generation visible to the signed-in member (RLS opens `select` to all
 * authenticated users), with a signed URL per image.
 */
export async function listGenerations(supabase: SupabaseClient): Promise<Generation[]> {
  const { data, error } = await supabase
    .from("generations")
    .select("*")
    .order("taken_at", { ascending: false });

  if (error) throw error;
  const rows = (data || []) as Row[];
  if (!rows.length) return [];

  const { data: signed } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(rows.map((r) => r.storage_path), SIGNED_URL_TTL);

  const urlByPath = new Map<string, string>();
  (signed || []).forEach((s) => {
    if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
  });

  return rows.map((r) => rowToGeneration(r, urlByPath.get(r.storage_path) ?? null));
}

/**
 * Turn one raw `generations` row into a `Generation`, minting a fresh signed
 * URL for its image. Used for rows that arrive outside the initial load — e.g.
 * a Realtime INSERT from another member — where no URL was fetched up front.
 */
export async function hydrateGeneration(
  supabase: SupabaseClient,
  row: Row,
): Promise<Generation> {
  const { data: signed } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(row.storage_path, SIGNED_URL_TTL);
  return rowToGeneration(row, signed?.signedUrl ?? null);
}

export async function listMembers(supabase: SupabaseClient): Promise<Member[]> {
  // Only actual members — a signed-in non-member has a profile row too.
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url")
    .eq("is_member", true);
  if (error) return [];
  return (data || []).map(
    (p: { id: string; display_name: string; avatar_url: string | null }) => ({
      id: p.id,
      displayName: p.display_name || "member",
      avatarUrl: p.avatar_url || "",
    }),
  );
}

export type ImportResult = {
  added: Generation[];
  duplicates: number;
  failed: number;
};

/**
 * Hash → parse metadata → upload the blob → insert the row.
 *
 * Dedupe is enforced by the (user_id, content_hash) unique index rather than a
 * client-side set, so a duplicate is a 23505 from the insert. We upload first,
 * so a losing race leaves an orphaned object — cleaned up on the spot.
 */
export async function importFiles(
  supabase: SupabaseClient,
  userId: string,
  fileList: FileList | File[],
  onProgress?: (done: number, total: number) => void,
): Promise<ImportResult> {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
  const added: Generation[] = [];
  let duplicates = 0;
  let failed = 0;

  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    onProgress?.(i, files.length);

    try {
      const hash = await fileHash(f);

      // Cheap pre-check so re-importing a folder doesn't upload everything again.
      const { data: existing } = await supabase
        .from("generations")
        .select("id")
        .eq("user_id", userId)
        .eq("content_hash", hash)
        .maybeSingle();

      if (existing) {
        duplicates++;
        continue;
      }

      const objectUrl = URL.createObjectURL(f);
      const dims = await readDims(objectUrl);
      URL.revokeObjectURL(objectUrl);

      const meta = await readNaiMeta(f);
      const d = new Date(f.lastModified || Date.now());
      const width = meta.w || dims.w || null;
      const height = meta.h || dims.h || null;
      const ext = (f.name.match(/\.([^.]+)$/)?.[1] || "png").toLowerCase();

      const id = crypto.randomUUID();
      const storagePath = `${userId}/${id}.${ext}`;

      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(storagePath, f, { contentType: f.type || "image/png", upsert: false });
      if (upErr) throw upErr;

      const insert = {
        id,
        user_id: userId,
        storage_path: storagePath,
        content_hash: hash,
        prompt: meta.prompt || f.name.replace(/\.[^.]+$/, ""),
        char_prompts: meta.charPrompts || [],
        negative: meta.negative || "",
        model: cleanModel(meta.model) || "Imported image",
        sampler: meta.sampler || "",
        steps: meta.steps ?? null,
        guidance: meta.guidance ?? null,
        scheduler: meta.scheduler || "",
        seed: meta.seed ?? null,
        width,
        height,
        tags: [],
        favorite: false,
        taken_at: d.toISOString(),
      };

      const { data: row, error: insErr } = await supabase
        .from("generations")
        .insert(insert)
        .select()
        .single();

      if (insErr) {
        // Unique violation — someone (or another tab) got there first.
        await supabase.storage.from(BUCKET).remove([storagePath]);
        if (insErr.code === "23505") {
          duplicates++;
          continue;
        }
        throw insErr;
      }

      const { data: signed } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(storagePath, SIGNED_URL_TTL);

      added.push(rowToGeneration(row as Row, signed?.signedUrl ?? null));
    } catch {
      failed++;
    }
  }

  onProgress?.(files.length, files.length);
  return { added, duplicates, failed };
}

export async function setFavorite(
  supabase: SupabaseClient,
  id: string,
  favorite: boolean,
): Promise<void> {
  const { error } = await supabase.from("generations").update({ favorite }).eq("id", id);
  if (error) throw error;
}

export async function setTags(
  supabase: SupabaseClient,
  id: string,
  tags: string[],
): Promise<void> {
  const { error } = await supabase.from("generations").update({ tags }).eq("id", id);
  if (error) throw error;
}

/** Removes the Storage object *and* the row. */
export async function deleteGenerations(
  supabase: SupabaseClient,
  items: Pick<Generation, "id" | "storagePath">[],
): Promise<void> {
  if (!items.length) return;

  const { error } = await supabase
    .from("generations")
    .delete()
    .in("id", items.map((i) => i.id));
  if (error) throw error;

  await supabase.storage.from(BUCKET).remove(items.map((i) => i.storagePath));
}

export async function downloadBlob(
  supabase: SupabaseClient,
  gen: Generation,
): Promise<Blob | null> {
  const { data } = await supabase.storage.from(BUCKET).download(gen.storagePath);
  if (data) return data;

  if (gen.url) {
    try {
      return await (await fetch(gen.url)).blob();
    } catch {
      return null;
    }
  }
  return null;
}
