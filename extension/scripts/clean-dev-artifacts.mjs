import fs from "node:fs";
import path from "node:path";

import { banner, bullet, ok } from "../../scripts/cli-style.mjs";

const root = process.cwd();
const devSessionPath = path.join(root, ".dev-session");

for (const target of ["dist", ".vite"]) {
  fs.rmSync(path.join(root, target), { recursive: true, force: true });
}

/** Vite config-loader leftovers: `vite.config.ts.timestamp-<ms>-<hash>.mjs`. */
const viteConfigTimestamp = /\.timestamp-\d+-[0-9a-f]+\.mjs$/i;
let removedTimestampBundles = 0;
for (const name of fs.readdirSync(root)) {
  if (!viteConfigTimestamp.test(name)) continue;
  fs.rmSync(path.join(root, name), { force: true });
  removedTimestampBundles += 1;
}

fs.writeFileSync(devSessionPath, `${Date.now()}\n`, "utf8");

banner("dev:reset", "fresh CRXJS workspace");
ok("Prepared dev workspace");
bullet("Removed dist/ and .vite/");
if (removedTimestampBundles > 0) {
  bullet(`Removed ${removedTimestampBundles} Vite config timestamp bundle(s)`);
}
bullet("Wrote .dev-session marker");
console.log("");
