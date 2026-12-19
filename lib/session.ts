import { env } from "cloudflare:workers";
const enc = new TextEncoder();
const hex = (b: ArrayBuffer) =>
  Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, "0")).join(
    "",
  );
export async function hash(s: string) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
}
export async function secret(p: string, salt = crypto.randomUUID() as string) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(p),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return (
    salt +
    ":" +
    hex(
      await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          hash: "SHA-256",
          salt: enc.encode(salt),
          iterations: 100000,
        },
        key,
        256,
      ),
    )
  );
}
export const token = (r: Request) =>
  hash(r.headers.get("cookie")?.match(/(?:^|; *)fg=([^;]+)/)?.[1] || "");
export async function account(r: Request) {
  return env
    .DB!.prepare(
      "SELECT id,name,email,phone FROM accounts JOIN sessions ON accounts.id=sessions.owner WHERE token=? AND expires>?",
    )
    .bind(await token(r), Date.now())
    .first<{ id: number; name: string; email: string; phone: string }>();
}
export function result(body: any, status = 200, cookie?: string) {
  const headers = new Headers({ "Cache-Control": "private,no-store" });
  if (cookie !== undefined)
    headers.set(
      "Set-Cookie",
      "fg=" +
        cookie +
        "; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=" +
        (cookie ? 28800 : 0),
    );
  return Response.json(body, { headers, status });
}
