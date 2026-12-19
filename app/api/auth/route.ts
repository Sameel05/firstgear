import { env } from "cloudflare:workers";
import { account, hash, secret, token, result } from "../../../lib/session";
export const dynamic = "force-dynamic";
export async function GET(r: Request) {
  return result({
    user: await account(r),
    mail: !!((env as any).RESEND_API_KEY && (env as any).MAIL_FROM),
  });
}
export async function POST(r: Request) {
  const fail = (error: string) => result({ error }, 400);
  try {
    if (!r.headers.get("content-type")?.startsWith("application/json"))
      return fail("Invalid request");
    const db = env.DB!,
      {
        op,
        email: input,
        password,
        name,
        phone,
        code,
        nonce,
      } = (await r.json()) as any,
      now = Date.now();
    const email = String(input || "")
        .trim()
        .toLowerCase(),
      mail = (env as any).RESEND_API_KEY,
      from = (env as any).MAIL_FROM;
    if (op === "logout") {
      await db
        .prepare("DELETE FROM sessions WHERE token=?")
        .bind(await token(r))
        .run();
      return result({}, 200, "");
    }
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 180)
      return fail("Enter your email.");
    const bucket = await hash(email + Math.floor(now / 600000));
    let hit = await db
      .prepare(
        "INSERT INTO limits VALUES(?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits",
      )
      .bind(bucket)
      .first<number>("hits");
    if ((hit || 0) > 25)
      return fail("Too many attempts. Try again in ten minutes.");
    let user = await db
      .prepare("SELECT id,secret FROM accounts WHERE email=?")
      .bind(email)
      .first<{ id: number; secret: string }>();
    if (op === "verify") {
      let c = await db
        .prepare(
          "UPDATE challenges SET tries=tries+1 WHERE email=? AND nonce=? AND expires>? AND tries<5 RETURNING *",
        )
        .bind(email, nonce, now)
        .first<any>();
      if (!c || (await hash(nonce + code)) !== c.digest)
        return fail(
          "Invalid or expired code. Request a new one after five attempts.",
        );
      let payload = JSON.parse(c.payload);
      let used = await db
        .prepare(
          "DELETE FROM challenges WHERE email=? AND nonce=? RETURNING nonce",
        )
        .bind(email, nonce)
        .first();
      if (!used) return fail("Code already used.");
      if (payload.op === "signup") {
        if (user) return fail("Already registered. Sign in instead.");
        await db
          .prepare(
            "INSERT INTO accounts(email,name,phone,secret) VALUES(?,?,?,?)",
          )
          .bind(email, payload.name, payload.phone, payload.secret)
          .run();
      } else if (payload.op === "reset") {
        if (!mail || !from || !user) return fail("Recovery unavailable");
        await db.batch([
          db
            .prepare("UPDATE accounts SET secret=? WHERE id=?")
            .bind(payload.secret, user.id),
          db.prepare("DELETE FROM sessions WHERE owner=?").bind(user.id),
        ]);
      } else if (!user || user.secret !== payload.secret)
        return fail("Sign in again.");
      let key = crypto.randomUUID() + crypto.randomUUID();
      await db
        .prepare(
          "INSERT INTO sessions SELECT ?,id,? FROM accounts WHERE email=?",
        )
        .bind(await hash(key), now + 28800000, email)
        .run();
      return result({ ok: true }, 200, key);
    }
    if (
      !["signup", "login", "reset"].includes(op) ||
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    )
      return fail("Use 8–128 characters.");
    if (op === "signup" && (user || !name?.trim() || !/^\d{10}$/.test(phone)))
      return fail(
        user
          ? "Already registered. Sign in instead."
          : "Check your name and phone.",
      );
    if (op === "reset" && (!mail || !from || !user))
      return fail(
        "Recovery requires configured email delivery and an existing account.",
      );
    let digest = await secret(
      password,
      op === "login" ? user?.secret.split(":")[0] : undefined,
    );
    if (op === "login" && digest !== user?.secret)
      return fail("Incorrect email or password.");
    const id = crypto.randomUUID(),
      otp = String(
        100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000),
      );
    let saved = await db
      .prepare(
        "INSERT INTO challenges VALUES(?,?,?,?,0,?) ON CONFLICT(email) DO UPDATE SET nonce=excluded.nonce,digest=excluded.digest,expires=excluded.expires,tries=0,payload=excluded.payload WHERE challenges.expires<=?",
      )
      .bind(
        email,
        id,
        await hash(id + otp),
        now + 300000,
        JSON.stringify({ op, name, phone, secret: digest }),
        now + 270000,
      )
      .run();
    if (!saved.meta.changes)
      return fail("Wait 30 seconds before requesting another code.");
    if (mail && from) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + mail,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [email],
          subject: "FirstGear verification",
          text:
            "Your FirstGear code is " + otp + ". It expires in five minutes.",
        }),
      });
      if (!res.ok) return fail("Email delivery failed. Try again later.");
    }
    return result({
      nonce: id,
      email,
      expires: now + 300000,
      preview: mail && from ? undefined : otp,
    });
  } catch {
    return fail("Unable to process request. Please try again.");
  }
}
