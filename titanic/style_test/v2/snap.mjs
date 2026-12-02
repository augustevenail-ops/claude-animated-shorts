import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
const [,, file, out, w = "1080", h = "1920"] = process.argv;
const b = await chromium.launch({ args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 2 });
await p.goto("file://" + file + (process.env.QS ? "?" + process.env.QS : "")); await p.waitForSelector("body[data-done]");
await p.screenshot({ path: out, clip: { x: 0, y: 0, width: Number(w), height: Number(h) } });
await b.close(); console.log("ok");
