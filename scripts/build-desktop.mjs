import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const desktopDir = resolve(root, "dist-desktop");
const distDir = resolve(root, "dist");
const downloadsDir = resolve(distDir, "downloads");

const result = spawnSync(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["vite", "build", "--config", "vite.desktop.config.ts"],
  { cwd: root, stdio: "inherit", env: process.env },
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

const sourceHtml = resolve(desktopDir, "index.html");
if (!existsSync(sourceHtml)) {
  console.error("Desktop build did not produce dist-desktop/index.html");
  process.exit(1);
}

let html = readFileSync(sourceHtml, "utf8");
if (!html.includes("__CC_SEED__")) {
  html = html.replace(
    "</head>",
    '<script id="cc-seed">window.__CC_SEED__=null;</script></head>',
  );
}

mkdirSync(downloadsDir, { recursive: true });
const rootCopy = resolve(distDir, "command-centre-desktop.html");
const downloadCopy = resolve(downloadsDir, "command-centre-desktop.html");
writeFileSync(rootCopy, html);
writeFileSync(downloadCopy, html);
copyFileSync(rootCopy, downloadCopy);

rmSync(desktopDir, { recursive: true, force: true });

console.log("Wrote dist/command-centre-desktop.html");
console.log("Wrote dist/downloads/command-centre-desktop.html");
