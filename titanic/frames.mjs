import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs";
const [,, n0, n1] = process.argv.map(Number);
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (let f = n0; f < n1; f++) {
  await p.goto("file://" + process.cwd() + "/index.html?t=" + (f / 30).toFixed(4));
  await p.waitForFunction(() => window.done, null, { timeout: 600000 });
  const url = await p.evaluate(() => document.getElementById("c").toDataURL("image/png"));
  fs.writeFileSync(`frames/f${String(f).padStart(4, "0")}.png`, Buffer.from(url.split(",")[1], "base64"));
}
await b.close();
