import { env } from "cloudflare:workers";
import { seed, act } from "../../../lib/school";
export const dynamic = "force-dynamic";
import { account } from "../../../lib/session";
async function read(id: number) {
  let db = env.DB!;
  await db
    .prepare("INSERT OR IGNORE INTO school VALUES(?,?,0)")
    .bind(id, JSON.stringify(seed()))
    .run();
  return JSON.parse(
    (await db
      .prepare("SELECT data FROM school WHERE id=?")
      .bind(id)
      .first("data")) as string,
  );
}
export async function GET(r: Request) {
  return Response.json(await read(((await account(r))?.id || 0) + 1), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(r: Request) {
  try {
    if (!r.headers.get("content-type")?.startsWith("application/json"))
      return new Response("", { status: 400 });
    let id = ((await account(r))?.id || 0) + 1,
      a = (await r.json()) as any,
      s = await read(id);
    if (s.rev === a.rev) {
      let next = act(s, a);
      next.rev = a.rev + 1;
      let result = await env
        .DB!.prepare("UPDATE school SET data=?,rev=? WHERE id=? AND rev=?")
        .bind(JSON.stringify(next), next.rev, id, a.rev)
        .run();
      if (result.meta.changes) return Response.json(next);
    }
    return Response.json(
      { error: "Records changed. Refresh and retry." },
      { status: 409 },
    );
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
