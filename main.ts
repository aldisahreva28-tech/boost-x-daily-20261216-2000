// Boost X 16 Des entry: validates POSTS.json and copies it to the output dir.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? ".";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw);
const posts = data.posts;

if (!Array.isArray(posts)) {
  throw new Error("POSTS.json must contain a posts array");
}
if (posts.length > 4) {
  throw new Error("at most 4 posts are allowed");
}

const seen = new Set();
const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const webPattern = /^https:\/\/x\.com\/i\/web\/status\/(\d+)$/;

for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("each post must be a string URL");
  }
  const match = post.match(pattern);
  const webMatch = post.match(webPattern);
  if (!match && !webMatch) {
    throw new Error(`not an X post URL: ${post}`);
  }
  if (match && match[1].toLowerCase() === "makefunai") {
    throw new Error("posts by @makefunai are not allowed");
  }
  const id = match ? match[2] : webMatch[1];
  if (seen.has(id)) {
    throw new Error(`duplicate post: ${post}`);
  }
  seen.add(id);
}

mkdirSync(outDir, { recursive: true });
const output = JSON.stringify({ posts }, null, 2) + "\n";
writeFileSync(join(outDir, "POSTS.json"), output, { mode: 0o644 });
console.log(`ok: ${posts.length} post(s) validated and copied`);
