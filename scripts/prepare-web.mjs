import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = process.argv[2] || path.join(root, "upstream", "index.html");
const target = path.join(root, "www", "index.html");

let html = fs.readFileSync(source, "utf8");
const ui = fs.readFileSync(path.join(root, "scripts", "proxy-ui.js"), "utf8");
const block = `\n<script>\n${ui}\n</script>\n`;

// 幂等：已注入则先移除旧块
const marker = "/* 小Git书 Android 版 - 网络代理设置面板";
if (html.includes(marker)) {
  const start = html.lastIndexOf("<script>", html.indexOf(marker));
  const end = html.indexOf("</script>", start) + "</script>".length;
  html = html.slice(0, start) + html.slice(end);
}

if (!html.includes("</body>")) throw new Error("source html has no </body>");
html = html.replace("</body>", block + "</body>");
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, html);
console.log(`prepared ${target} (${html.length} bytes)`);
