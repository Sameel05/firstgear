import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { build } from "esbuild";
import { randomUUID } from "node:crypto";
const db = new DatabaseSync(":memory:");
for (const file of readdirSync("drizzle")
  .filter((x) => x.endsWith(".sql"))
  .sort())
  db.exec(readFileSync("drizzle/" + file, "utf8"));
globalThis.mockDb = {
  prepare(sql) {
    const st = db.prepare(sql);
    return {
      bind(...args) {
        return {
          first: (key) => {
            const row = st.get(...args);
            return key ? row?.[key] : row;
          },
          run: () => ({ meta: st.run(...args) }),
        };
      },
    };
  },
};
async function api(name) {
  let b = await build({
    entryPoints: ["app/api/" + name + "/route.ts"],
    bundle: true,
    format: "esm",
    write: false,
    plugins: [
      {
        name: "fake-worker",
        setup(x) {
          x.onResolve({ filter: /cloudflare:workers/ }, () => ({
            path: "mock",
            namespace: "mock",
          }));
          x.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
            contents: "export const env={DB:globalThis.mockDb}",
          }));
        },
      },
    ],
  });
  return import(
    "data:text/javascript;base64," +
      Buffer.from(b.outputFiles[0].contents).toString("base64")
  );
}
let auth = await api("auth"),
  school = await api("school");
function req(body, cookie = "") {
  return new Request("https://example.test/", {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify(body),
  });
}
const profile = {
  name: "Tester",
  phone: "0000000000",
  password: randomUUID(),
  email: "tester@example.invalid",
};
test("signup, OTP, session, login, workspace isolation and concurrency", async () => {
  let t = await (await auth.POST(req({ ...profile, op: "signup" }))).json();
  assert.match(t.preview, /^\d{6}$/);
  let a = { email: t.email, op: "verify", nonce: t.nonce, code: t.preview };
  assert.equal((await auth.POST(req({ ...a, code: "000000" }))).status, 400);
  let ok = await auth.POST(req(a)),
    cookie = ok.headers.get("set-cookie").split(";")[0];
  assert.equal((await auth.POST(req(a))).status, 400);
  assert.equal(
    (await (await auth.GET(req({}, cookie))).json()).user.name,
    profile.name,
  );
  let write = () =>
    school.POST(
      req(
        { rev: 0, op: "book", i: 0, d: "2099-01-01", h: 12, kind: "Practical" },
        cookie,
      ),
    );
  assert.deepEqual(
    (await Promise.all([write(), write()])).map((x) => x.status).sort(),
    [200, 409],
  );
  assert.equal((await (await school.GET(req({}))).json()).rev, 0);
  await auth.POST(req({ op: "logout" }, cookie));
  assert.ok(!(await (await auth.GET(req({}, cookie))).json()).user);
  assert.equal(
    (
      await auth.POST(
        req({ ...profile, op: "login", password: "wrong-example" }),
      )
    ).status,
    400,
  );
  let login = await (await auth.POST(req({ ...profile, op: "login" }))).json();
  assert.equal(
    (await auth.POST(req({ ...a, nonce: login.nonce, code: login.preview })))
      .status,
    200,
  );
});
test("expired OTP is rejected", async () => {
  let email = "expiry@example.invalid",
    t = await (
      await auth.POST(req({ ...profile, op: "signup", email }))
    ).json();
  db.exec("UPDATE challenges SET expires=0");
  assert.equal(
    (
      await auth.POST(
        req({ email, op: "verify", nonce: t.nonce, code: t.preview }),
      )
    ).status,
    400,
  );
});
