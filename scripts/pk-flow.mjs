// AI生成
import puppeteer from "puppeteer-core";
import { createLevel } from "@spot/shared";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.env.SPOT_BASE ?? "http://127.0.0.1:5180";
const shots = "docs/screenshots";
const ROUND_SCENES = ["cafe", "ocean", "space"];

function levelFor(round) {
  return createLevel(ROUND_SCENES[(round - 1) % ROUND_SCENES.length], 8000 + round * 137, 5);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  protocolTimeout: 30000,
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"]
});

async function pause(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function focus(page) {
  await page.bringToFront();
  await pause(220);
}

async function makePage(name) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/pk`, { waitUntil: "networkidle0" });
  await page.type("input.input", name);
  return page;
}

const host = await makePage("房主");
await host.click(".action--create");
await host.waitForFunction(() => location.pathname.startsWith("/pk/room/"), { timeout: 8000 });
const code = await host.evaluate(() => location.pathname.split("/").pop());

const guest = await makePage("挑战者");
await guest.type(".code-input", code);
await guest.click(".mini-go");
await guest.waitForFunction(() => location.pathname.startsWith("/pk/room/"), { timeout: 8000 });

await focus(host);
await host.waitForFunction(() => !document.querySelector(".lobby__foot .btn")?.disabled, { timeout: 8000 });
await host.screenshot({ path: `${shots}/05-pk-lobby.png` });
console.log("room", code, "lobby ready");

await host.click(".lobby__foot .btn");
await host.waitForSelector(".scoreboard", { timeout: 12000 });
await pause(400);
await host.screenshot({ path: `${shots}/06-pk-playing.png` });

async function tapSpot(page, spot) {
  await focus(page);
  await page.evaluate(() => {
    document.querySelector(".board")?.scrollIntoView({ block: "center" });
  });
  const box = await page.evaluate(() => {
    const el = document.querySelector(".board__frame .board__canvas");
    const rect = el.getBoundingClientRect();
    return { x: rect.x, y: rect.y, w: rect.width, h: rect.height };
  });
  await page.mouse.click(box.x + (spot.x / 1000) * box.w, box.y + (spot.y / 700) * box.h);
  await pause(300);
}

for (let round = 1; round <= 3; round += 1) {
  const spots = levelFor(round).spots;
  await tapSpot(host, spots[0]);
  await tapSpot(host, spots[1]);
  await tapSpot(guest, spots[2]);
  await tapSpot(host, spots[3]);
  if (round === 1) {
    await focus(host);
    await host.screenshot({ path: `${shots}/07-pk-marks.png` });
    await focus(guest);
    await guest.screenshot({ path: `${shots}/08-pk-rival-view.png` });
  }
  await tapSpot(host, spots[4]);
  await focus(host);
  await host.waitForSelector(".interlude", { timeout: 8000 });
  if (round === 1) await host.screenshot({ path: `${shots}/09-pk-round.png` });
  await host.evaluate(() => {
    const btn = [...document.querySelectorAll(".interlude .btn")].find(
      (el) => el.textContent.includes("回合") || el.textContent.includes("结果")
    );
    btn?.click();
  });
  if (round < 3) {
    await host.waitForSelector(".scoreboard", { timeout: 12000 });
    await pause(300);
  }
}

await focus(host);
await host.waitForSelector(".match", { timeout: 12000 });
await pause(400);
await host.screenshot({ path: `${shots}/10-pk-result.png` });
const summary = await host.evaluate(() => document.querySelector(".match__title")?.textContent ?? "");
const scores = await host.evaluate(() =>
  [...document.querySelectorAll(".match__score b")].map((el) => el.textContent)
);
console.log("match result:", summary.trim(), scores.join(" : "));
await browser.close();