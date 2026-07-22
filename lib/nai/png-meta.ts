/**
 * NovelAI PNG metadata extraction.
 *
 * Walks the PNG chunk table by hand (tEXt / iTXt after the 8-byte signature) and
 * pulls the generation parameters NovelAI writes into `Description` / `Software`
 * / `Source` / `Comment`. Ported from the design prototype — this runs
 * client-side, before upload.
 */

export type NaiMeta = {
  prompt?: string;
  charPrompts?: string[];
  negative?: string;
  model?: string;
  sampler?: string;
  steps?: number;
  guidance?: number;
  scheduler?: string;
  seed?: number;
  w?: number;
  h?: number;
};

export async function readNaiMeta(file: File): Promise<NaiMeta> {
  if (!/\.png$/i.test(file.name) && file.type !== "image/png") return {};

  try {
    const buf = new Uint8Array(await file.arrayBuffer());
    const dv = new DataView(buf.buffer);
    const td = new TextDecoder();
    const chunks: Record<string, string> = {};

    let off = 8; // skip the PNG signature
    while (off + 8 <= buf.length) {
      const len = dv.getUint32(off);
      off += 4;
      const type = String.fromCharCode(buf[off], buf[off + 1], buf[off + 2], buf[off + 3]);
      off += 4;

      if (type === "tEXt") {
        let i = off;
        while (i < off + len && buf[i] !== 0) i++;
        chunks[td.decode(buf.slice(off, i))] = td.decode(buf.slice(i + 1, off + len));
      } else if (type === "iTXt") {
        let i = off;
        while (buf[i] !== 0) i++;
        const key = td.decode(buf.slice(off, i));
        let j = i + 3; // null terminator + compression flag + compression method
        while (buf[j] !== 0) j++;
        j++; // language tag
        while (buf[j] !== 0) j++;
        j++; // translated keyword
        chunks[key] = td.decode(buf.slice(j, off + len));
      }

      off += len + 4; // payload + CRC
      if (type === "IEND") break;
    }

    const meta: NaiMeta = {};
    if (chunks.Description) meta.prompt = chunks.Description;
    if (chunks.Software) meta.model = chunks.Software;
    if (chunks.Source && /nai|novelai|diffusion/i.test(chunks.Source)) meta.model = chunks.Source;

    let c: Record<string, unknown> = {};
    if (chunks.Comment) {
      try {
        c = JSON.parse(chunks.Comment);
      } catch {
        // Non-JSON Comment chunk — fall back to the tEXt fields above.
      }
    }

    const v4 = (c.v4_prompt as { caption?: { base_caption?: string; char_captions?: { char_caption?: string }[] } })
      ?.caption;

    if (v4?.base_caption) meta.prompt = v4.base_caption;
    if (!meta.prompt && typeof c.prompt === "string") meta.prompt = c.prompt;
    if (v4 && Array.isArray(v4.char_captions)) {
      meta.charPrompts = v4.char_captions
        .map((cc) => (cc.char_caption || "").trim())
        .filter(Boolean);
    }

    if (typeof c.uc === "string") meta.negative = c.uc;
    if (c.seed != null) meta.seed = Number(c.seed);
    if (typeof c.sampler === "string") meta.sampler = c.sampler;
    if (c.steps != null) meta.steps = Number(c.steps);
    if (c.scale != null) meta.guidance = Number(c.scale);
    if (typeof c.noise_schedule === "string") meta.scheduler = c.noise_schedule;
    if (c.width) meta.w = Number(c.width);
    if (c.height) meta.h = Number(c.height);

    return meta;
  } catch {
    return {};
  }
}

/** "NovelAI Diffusion V4.5 4BDE2A90" → "NovelAI Diffusion V4.5" */
export function cleanModel(m: string | null | undefined): string {
  return (m || "").replace(/\s+[0-9A-Fa-f]{6,}(\s+[0-9A-Fa-f]{6,})*\s*$/, "").trim();
}

/** Grid chip form: "NovelAI Diffusion V4.5" → "V4.5" */
export function modelShort(m: string | null | undefined): string {
  return cleanModel(m).replace(/(NAI|NovelAI) Diffusion /, "");
}

/** Reads pixel dimensions when the PNG metadata doesn't carry them. */
export function readDims(url: string): Promise<{ w: number; h: number }> {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => res({ w: 0, h: 0 });
    img.src = url;
  });
}
