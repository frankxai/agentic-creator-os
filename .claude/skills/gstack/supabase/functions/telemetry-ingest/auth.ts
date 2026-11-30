// Request guards for telemetry-ingest: shared-secret auth and a hard body cap.
// Kept free of Deno-only APIs so it can be unit-tested under Bun/Node.

export const SECRET_ENV = "TELEMETRY_INGEST_SECRET";
export const SECRET_HEADER = "x-telemetry-secret";

const enc = new TextEncoder();

// Constant-time string comparison: hash both sides to fixed-length digests,
// then compare every byte without early exit (no length or prefix leak).
export async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const [da, db] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const x = new Uint8Array(da);
  const y = new Uint8Array(db);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

// Fails closed: a missing or empty configured secret rejects every request.
export async function isAuthorized(req: Request, secret: string | undefined): Promise<boolean> {
  if (!secret) return false;
  const provided = req.headers.get(SECRET_HEADER);
  if (!provided) return false;
  return await timingSafeEqual(provided, secret);
}

export class PayloadTooLarge extends Error {}

// Reads the body as text, aborting once more than maxBytes have arrived.
// Content-Length alone is not trusted (it can be absent or wrong).
export async function readCappedText(req: Request, maxBytes: number): Promise<string> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) throw new PayloadTooLarge();
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new PayloadTooLarge();
    }
    chunks.push(value);
  }
  const buf = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) { buf.set(c, off); off += c.byteLength; }
  return new TextDecoder().decode(buf);
}
