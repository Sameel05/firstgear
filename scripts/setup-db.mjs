import { readdirSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
if (!existsSync("dist/server/wrangler.json"))
  throw Error("Run npm run build first.");
for (const file of readdirSync("drizzle")
  .filter((x) => x.endsWith(".sql"))
  .sort()) {
  const p = spawnSync(
    process.execPath,
    [
      "--import",
      "./scripts/sites-env.mjs",
      "./node_modules/wrangler/bin/wrangler.js",
      "d1",
      "execute",
      "DB",
      "--local",
      "--config",
      "dist/server/wrangler.json",
      "--persist-to",
      ".wrangler/state",
      "--file",
      "drizzle/" + file,
    ],
    { stdio: "inherit" },
  );
  if (p.status) process.exit(p.status);
}
