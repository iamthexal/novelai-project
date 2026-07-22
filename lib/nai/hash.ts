/**
 * SHA-256 of the file contents — the dedupe key. Kept identical to the
 * prototype so hashes stay comparable, and enforced server-side by the
 * (user_id, content_hash) unique index.
 */
export async function fileHash(f: File): Promise<string> {
  try {
    const buf = await f.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    // crypto.subtle needs a secure context; degrade to a cheap identity key.
    return `${f.name}:${f.size}:${f.lastModified}`;
  }
}
