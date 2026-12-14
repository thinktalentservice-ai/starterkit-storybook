/* Moves every @devopsthink/* dependency to its newest published version, pinned
   exactly, then installs. Needs an npm login that can read the private packages. */
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const { dependencies } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const kit = Object.keys(dependencies).filter((name) => name.startsWith("@devopsthink/"));

execSync(`pnpm add --save-exact ${kit.map((name) => `${name}@latest`).join(" ")}`, { stdio: "inherit" });
