// AI生成
import puppeteer from "puppeteer-core";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.env.SPOT_BASE ?? "http://127.0.0.1:5180";
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  protocolTimeout: 20000,
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"]
});
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const host = await browser.newPage();
await host.setViewport({ width: 390, height: 900 });
await host.goto(`${BASE}/pk`, { waitUntil: "networkidle0" });
await host.type("input.input", "房主");
await host.click(".action--create");
await host.waitForFunction(() => location.pathname.startsWith("/pk/room/"), { timeout: 8000 });
const code = await host.evaluate(() => location.pathname.split("/").pop());

await host.waitForSelector(".invite-top", { timeout: 8000 });
const topText = await host.evaluate(() => document.querySelector(".topbar__side--end")?.innerText.trim() ?? "");
console.log("topbar:", JSON.stringify(topText));

await host.click(".invite-top");
await pause(500);
const invite = await host.evaluate(() => ({
  url: document.querySelector(".invite-card__url")?.textContent?.trim() ?? "",
  hint: document.querySelector(".invite-card__hint")?.textContent?.trim() ?? ""
}));
console.log("invite url:", invite.url);
console.log("link contains code:", invite.url.includes(`code=${code}`));
await host.screenshot({ path: "docs/screenshots/11-invite.png" });

const guest = await browser.newPage();
await guest.setViewport({ width: 390, height: 900 });
await guest.goto(`${BASE}/pk?code=${code}`, { waitUntil: "networkidle0" });
await guest.waitForSelector(".code-input", { timeout: 8000 });
await pause(600);
const filled = await guest.evaluate(() => document.querySelector(".code-input")?.value ?? "");
console.log("auto filled:", filled, "match:", filled === code);

const leaveText = await host.evaluate(() => document.querySelector(".room__leave")?.textContent?.trim() ?? "");
console.log("leave entry:", JSON.stringify(leaveText));
await browser.close();