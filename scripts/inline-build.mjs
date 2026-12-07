import { readdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(projectRoot, "dist");
const assetDir = path.join(distDir, "assets");

let html = await readFile(path.join(distDir, "index.html"), "utf8");
const assets = await readdir(assetDir);
const jsName = assets.find(name => name.endsWith(".js"));
const cssName = assets.find(name => name.endsWith(".css"));

if (!jsName) throw new Error("The Vite JavaScript bundle was not found.");
if (!cssName) throw new Error("The Vite CSS bundle was not found.");

const js = (await readFile(path.join(assetDir, jsName), "utf8"))
  .replace(/<\\/script/gi, "<\\\\/script");
const css = await readFile(path.join(assetDir, cssName), "utf8");

html = html.replace(
  /\\s*<script\\b[^>]*src="[^"]+\\.js"[^>]*>\\s*<\\/script>/i,
  () => `\\n    <script type="module">\\n${js}\\n    </script>`
);
html = html.replace(/\\s*<link\\b(?=[^>]*\\brel=["']modulepreload["'])[^>]*>/gi, "");
html = html.replace(
  /\\s*<link\\b[^>]*href="[^"]+\\.css"[^>]*>/i,
  () => `\\n    <style>\\n${css}\\n    </style>`
);

if (/<(?:script|link)\\b[^>]*(?:src|href)=["'][^"']*\\/assets\\/[^"']+["'][^>]*>/i.test(html)) {
  throw new Error("The built page still references external bundle assets.");
}

await writeFile(path.join(distDir, "index.html"), html, "utf8");
await rm(assetDir, { recursive: true, force: true });
console.log("Created a single-file offline game: dist/index.html");
