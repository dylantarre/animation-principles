#!/usr/bin/env node
// Nine v1 skill names carry on in v2. Copy v2/skills/<name> to each one's original
// v1 path so existing installs keep updating. Edit v2/skills, then run this.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { skills } = JSON.parse(fs.readFileSync(path.join(root, "evals/v1-compat.json"), "utf8"));
for (const { path: file, status } of skills) {
  if (status !== "mirrored") continue;
  const dest = path.dirname(path.join(root, file));
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(path.join(root, "v2/skills", path.basename(dest)), dest, { recursive: true });
}
