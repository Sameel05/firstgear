import { env } from "cloudflare:workers";
import { account, result } from "../../../lib/session";
export const dynamic = "force-dynamic";
async function prefix(r: Request) {
  const user = await account(r),
    params = new URL(r.url).searchParams;
  const id = params.get("learner"),
    type = params.get("type");
  return user && id && /^\d{1,5}$/.test(id) && type && /^[0-4]$/.test(type)
    ? "records/" + user.id + "/" + id + "/" + type
    : null;
}
export async function GET(r: Request) {
  let key = await prefix(r);
  if (!key) return result({ error: "Sign in to use documents." }, 403);
  let file = await env.BUCKET!.get(key);
  if (!file) return result({ error: "Document missing" }, 404);
  return new Response(file.body, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": "application/octet-stream",
      "Content-Disposition":
        'attachment; filename="sample.' + file.customMetadata?.ext + '"',
      "X-Content-Type-Options": "nosniff",
    },
  });
}
export async function POST(r: Request) {
  let key = await prefix(r);
  if (!key) return result({ error: "Sign in to use documents." }, 403);
  if (
    r.headers.get("x-firstgear") !== "sample" ||
    Number(r.headers.get("content-length")) > 2000000
  )
    return result({ error: "Maximum size 2 MB" }, 400);
  const bytes = new Uint8Array(await r.arrayBuffer());
  const ext =
    bytes[0] === 255 && bytes[1] === 216
      ? "jpg"
      : bytes[0] === 137 && bytes[1] === 80
        ? "png"
        : String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-"
          ? "pdf"
          : "";
  if (!ext || bytes.length > 2000000)
    return result({ error: "Choose a PDF, JPEG or PNG under 2 MB." }, 400);
  await env.BUCKET!.put(key, bytes, { customMetadata: { ext } });
  return result({ ok: true });
}
export async function DELETE(r: Request) {
  const key = await prefix(r);
  if (!key || r.headers.get("x-firstgear") !== "sample") return result({}, 403);
  await env.BUCKET!.delete(key);
  return result({ ok: true });
}
