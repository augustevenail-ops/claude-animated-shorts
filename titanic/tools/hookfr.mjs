import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs";
const [,, a, bb, N] = process.argv.map(Number); fs.mkdirSync("anim/01", { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (let f = a; f < bb; f++) {
  await p.goto("file://" + process.cwd() + "/index.html?safe=0.84&t=" + (5 * f / (N - 1)).toFixed(4));
  await p.waitForFunction(() => window.done, null, { timeout: 600000 });
  const url = await p.evaluate(() => document.getElementById("c").toDataURL("image/jpeg", 0.95));
  fs.writeFileSync(`anim/01/${String(f).padStart(4, "0")}.jpg`, Buffer.from(url.split(",")[1], "base64"));
}
await b.close();
