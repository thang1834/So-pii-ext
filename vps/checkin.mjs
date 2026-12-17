// So-pii-ext VPS runner: headed Chromium under Xvfb (never headless),
// persistent profile, one click per VN day, verify by button flip + balance.
// Stops without solving/retrying on captcha, identity verification, B04, B05
// and reports to Telegram with a screenshot. No password is stored or typed:
// the owner logs in once manually (--login via VNC), the profile keeps it.
//
// Usage:
//   node checkin.mjs            claim if claimable (one attempt/day)
//   node checkin.mjs --force    manual retry today
//   node checkin.mjs --check    observe only, never click
//   node checkin.mjs --login    open headed browser, wait for manual login
// Exit codes: 0 claimed/already, 2 blocked (captcha/verify/B04/B05),
//             3 unknown state, 4 already attempted today, 99 error.
import { chromium } from "playwright-core";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { detectState, detectBlocker, normalize, vnDateKey, shouldAttempt }
  from "./lib/detect.mjs";

const COINS_URL = "https://shopee.vn/shopee-coins/?scenario=1";
const PROFILE_DIR = process.env.PROFILE_DIR || "/data/profile";
const STATE_FILE = process.env.STATE_FILE || "/data/state.json";
const SHOT_DIR = process.env.SHOT_DIR || "/data/screenshots";
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || "/usr/bin/chromium";
const args = new Set(process.argv.slice(2));
const mode = args.has("--login") ? "login"
  : args.has("--check") ? "check" : "claim";
const force = args.has("--force");

async function loadState() {
  try { return JSON.parse(await readFile(STATE_FILE, "utf8")); }
  catch { return {}; }
}
async function saveState(patch) {
  const next = { ...(await loadState()), ...patch };
  await mkdir(path.dirname(STATE_FILE), { recursive: true });
  await writeFile(STATE_FILE, JSON.stringify(next, null, 2));
  return next;
}

async function telegram(text, photoPath) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) { console.log("[telegram skipped]", text); return; }
  try {
    if (photoPath) {
      const { readFile: rf } = await import("node:fs/promises");
      const form = new FormData();
      form.append("chat_id", chatId);
      form.append("caption", text);
      form.append("photo", new Blob([await rf(photoPath)], { type: "image/png" }),
        "so-pii-blocked.png");
      await fetch(`https://api.telegram.org/bot${token}/sendPhoto`,
        { method: "POST", body: form });
    } else {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
      });
    }
  } catch (err) {
    console.error("[telegram failed]", err.message);
  }
}

async function readPage(page) {
  const buttons = page.locator("main button, button");
  const texts = (await buttons.allInnerTexts()).map(normalize);
  const balanceEl = page.locator('main a[href="/coins"], a[href="/coins"]').first();
  const balanceText = await balanceEl.count()
    ? await balanceEl.innerText().catch(() => null) : null;
  const bodyText = await page.locator("body").innerText().catch(() => "");
  return {
    state: detectState(texts, balanceText, bodyText),
    blocker: detectBlocker(bodyText, page.url()),
    texts,
  };
}

async function screenshot(page, name) {
  await mkdir(SHOT_DIR, { recursive: true });
  const file = path.join(SHOT_DIR, `${vnDateKey()}-${name}.png`);
  await page.screenshot({ path: file }).catch(() => {});
  return file;
}

const today = vnDateKey();
const saved = await loadState();
if (mode === "claim" && !shouldAttempt({
  today, lastClaimedDate: saved.lastClaimedDate,
  lastAttemptDate: saved.lastAttemptDate, force,
})) {
  console.log(saved.lastClaimedDate === today
    ? "Already claimed today." : "Already attempted today; use --force to retry.");
  process.exit(saved.lastClaimedDate === today ? 0 : 4);
}

await mkdir(PROFILE_DIR, { recursive: true });
const context = await chromium.launchPersistentContext(PROFILE_DIR, {
  executablePath: CHROMIUM_PATH,
  headless: false, // headed under Xvfb on purpose; never headless
  viewport: { width: 1366, height: 900 },
  locale: "vi-VN",
  timezoneId: "Asia/Ho_Chi_Minh",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = context.pages()[0] || await context.newPage();

try {
  await page.goto(COINS_URL, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForTimeout(4000);

  if (mode === "login") {
    console.log("Login mode: sign in manually (VNC), solve any verification,");
    console.log("then leave the coins page open. Waiting up to 10 minutes...");
    for (let i = 0; i < 120; i++) {
      const { state, blocker } = await readPage(page);
      if (!blocker && state.status !== "unknown") {
        console.log("Logged in. State:", JSON.stringify(state));
        await saveState({ lastStatus: state.status, lastBalance: state.balance });
        await telegram(`🪙 So-pii-ext VPS: đăng nhập xong, trạng thái ${state.status}, số dư ${state.balance ?? "?"} xu.`);
        await context.close();
        process.exit(0);
      }
      await page.waitForTimeout(5000);
    }
    console.error("Login not completed within 10 minutes.");
    await context.close();
    process.exit(2);
  }

  // Page can still be loading at midnight reset (verified 2026-12-18
  // 00:05: loading dots misread as verify). Poll up to ~40s for a known
  // state before declaring a blocker.
  let { state, blocker } = await readPage(page);
  for (let i = 0; i < 8 && state.status === "unknown"; i++) {
    await page.waitForTimeout(5000);
    ({ state, blocker } = await readPage(page));
  }
  console.log("Before:", JSON.stringify(state), "blocker:", blocker);

  if (blocker) {
    const shot = await screenshot(page, `blocked-${blocker}`);
    await saveState({ lastStatus: "blocked", lastBlocker: blocker, lastSeenAt: Date.now() });
    await telegram(
      blocker === "B05"
        ? "🪙 So-pii-ext VPS: Shopee báo B05 (hoạt động bất thường). Đã dừng, không thử lại."
        : `🪙 So-pii-ext VPS: gặp ${blocker === "B04" ? "B04 (đã nhận qua tài khoản liên kết?)" : "captcha/xác minh đăng nhập"}. Không tự giải, cần xử lý tay qua VNC.`,
      shot);
    await context.close();
    process.exit(2);
  }

  if (state.status === "claimed") {
    await saveState({ lastClaimedDate: today, lastStatus: "claimed", lastBalance: state.balance });
    console.log("Already claimed today. Balance:", state.balance);
    await context.close();
    process.exit(0);
  }

  if (mode === "check") {
    console.log("Check only, not clicking. State:", JSON.stringify(state));
    await context.close();
    process.exit(state.status === "claimable" ? 0 : 3);
  }

  if (state.status !== "claimable") {
    const shot = await screenshot(page, "unknown");
    await telegram("🪙 So-pii-ext VPS: không nhận diện được trạng thái trang xu, không bấm. Ảnh chụp kèm theo.", shot);
    await context.close();
    process.exit(3);
  }

  // Record attempt before clicking: a crash/reload must not re-click.
  await saveState({ lastAttemptDate: today });
  const balanceBefore = state.balance;
  const button = page.getByRole("button", { name: /^Nhận ngay \d+ xu$/ }).first();
  await button.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await button.click(); // exactly once
  await page.waitForTimeout(6000);

  ({ state, blocker } = await readPage(page));
  console.log("After:", JSON.stringify(state), "blocker:", blocker);
  const verified = state.status === "claimed"
    || (balanceBefore !== null && state.balance !== null && state.balance > balanceBefore);

  if (verified && !blocker) {
    await saveState({
      lastClaimedDate: today, lastStatus: "claimed", lastBalance: state.balance,
    });
    await telegram(`🪙 Đã điểm danh Shopee Xu trên VPS. Nhận ${state.amount ?? 100} xu, số dư ${state.balance ?? "?"} xu.`);
    await context.close();
    process.exit(0);
  }

  const shot = await screenshot(page, blocker ? `blocked-${blocker}` : "unverified");
  await telegram(
    blocker
      ? `🪙 So-pii-ext VPS: sau khi bấm gặp ${blocker}, đã dừng không thử lại.`
      : "🪙 So-pii-ext VPS: đã bấm một lần nhưng chưa xác nhận được xu vào tài khoản, không bấm lại.",
    shot);
  await context.close();
  process.exit(blocker ? 2 : 3);
} catch (err) {
  console.error("Error:", err.message);
  await telegram(`🪙 So-pii-ext VPS lỗi: ${err.message}`).catch(() => {});
  await context.close().catch(() => {});
  process.exit(99);
}
