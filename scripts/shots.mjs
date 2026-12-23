// AI生成
import puppeteer from "puppeteer-core";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.env.SPOT_BASE ?? "http://127.0.0.1:5180";

const targets = [
  { path: "/", name: "01-home" },
  { path: "/solo", name: "02-solo" },
  { path: "/solo/s01", name: "03-solo-play" },
  { path: "/pk", name: "04-pk-entry" }
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"]
});

const page = await browser.newPage();
await page.setViewport({ width: 390, height: 900, deviceScaleFactor: 1 });
for (const target of targets) {
  await page.goto(`${BASE}${target.path}`, { waitUntil: "networkidle0" });
  await new Promise((resolve) => setTimeout(resolve, 700));
  const info = await page.evaluate(() => {
    const doc = document.documentElement;
    const wide = [...document.querySelectorAll("main, section, div")].filter(
      (el) => el.getBoundingClientRect().width > doc.clientWidth + 1
    );
    return {
      clientWidth: doc.clientWidth,
      scrollWidth: doc.scrollWidth,
      bodyScroll: document.body.scrollWidth,
      overflowing: wide.slice(0, 6).map((el) => ({
        tag: el.tagName,
        cls: String(el.className).slice(0, 40),
        width: Math.round(el.getBoundingClientRect().width)
      }))
    };
  });
  console.log(target.name, JSON.stringify(info));
  await page.screenshot({ path: `docs/screenshots/${target.name}.png` });
}
await browser.close();