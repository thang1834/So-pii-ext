// Automatic daily Shopee coin check-in in the owner's own browser session.
// 08:00 local time (or browser startup after 08:00) opens the coins page in a
// background tab; the content script clicks "Nhận ngay {n} xu" exactly once,
// verifies the button flips to "Quay lại vào ngày mai..." and/or the balance
// increases, then this worker closes the tab and notifies the result.
// Guards: one automatic attempt per VN day; stops without retrying on
// captcha / identity verification / B04 / B05. No credential, cookie or token
// is read or stored — only dates, last balance and last status.
importScripts("detect.js");

const COINS_URL = "https://shopee.vn/shopee-coins/?scenario=1";
const ALARM = "so-pii-daily-0800";
const ICON = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=";
let autoTabId = null;
let autoTimer = null;

function nextEightAm() {
  const next = new Date();
  next.setHours(8, 0, 0, 0);
  if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
  return next.getTime();
}

async function ensureAlarm() {
  const existing = await chrome.alarms.get(ALARM);
  if (!existing) {
    chrome.alarms.create(ALARM, { when: nextEightAm(), periodInMinutes: 24 * 60 });
  }
}

async function maybeAutoClaim(reason) {
  const today = self.SoPiiDetect.vnDateKey();
  const data = await chrome.storage.local.get([
    "autoEnabled", "lastClaimedDate", "lastAttemptDate",
  ]);
  if (data.autoEnabled === false) return;
  if (!self.SoPiiDetect.shouldAutoClaim({
    today,
    lastClaimedDate: data.lastClaimedDate,
    lastAttemptDate: data.lastAttemptDate,
    force: false,
  })) return;
  if (autoTabId !== null) return;
  const tab = await chrome.tabs.create({ url: COINS_URL, active: false });
  autoTabId = tab.id;
  await chrome.storage.local.set({ lastAutoReason: reason, lastAutoTabAt: Date.now() });
  clearTimeout(autoTimer);
  autoTimer = setTimeout(() => finishAutoTab("timeout"), 90_000);
}

async function finishAutoTab(result) {
  clearTimeout(autoTimer);
  if (autoTabId !== null) {
    const id = autoTabId;
    autoTabId = null;
    try { await chrome.tabs.remove(id); } catch (_) { /* already closed */ }
  }
  if (result === "timeout") {
    chrome.notifications.create("so-pii-result", {
      type: "basic", iconUrl: ICON, priority: 2,
      title: "🪙 So-pii-ext",
      message: "Chưa xác nhận được điểm danh hôm nay (quá thời gian chờ). Mở trang xu kiểm tra giúp tôi nhé.",
    });
  }
}

chrome.runtime.onInstalled.addListener(async () => { await ensureAlarm(); });
chrome.runtime.onStartup.addListener(async () => {
  await ensureAlarm();
  if (new Date().getHours() >= 8) maybeAutoClaim("startup-catchup");
});
ensureAlarm();

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM) maybeAutoClaim("daily-0800");
});

chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabId === autoTabId) { autoTabId = null; clearTimeout(autoTimer); }
});

chrome.notifications.onClicked.addListener((id) => {
  if (id === "so-pii-result" || id === "so-pii-blocked") {
    chrome.tabs.create({ url: COINS_URL });
  }
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type === "so-pii-run-now") {
    chrome.tabs.create({ url: COINS_URL + "&so_pii_force=1", active: true });
    return;
  }
  if (message?.type !== "so-pii-state") return;
  const { status, amount, balance, blocker, autoClicked } = message.state;
  const patch = { lastStatus: status, lastBalance: balance, lastSeenAt: Date.now() };
  if (status === "claimed") patch.lastClaimedDate = self.SoPiiDetect.vnDateKey();
  chrome.storage.local.set(patch);

  if (status === "claimable") {
    chrome.action.setBadgeText({ text: String(amount ?? "") });
    chrome.action.setBadgeBackgroundColor({ color: "#ee4d2d" });
  } else if (status === "claimed") {
    chrome.action.setBadgeText({ text: "✓" });
    chrome.action.setBadgeBackgroundColor({ color: "#16a34a" });
    if (autoClicked) {
      chrome.notifications.create("so-pii-result", {
        type: "basic", iconUrl: ICON, priority: 2,
        title: "🪙 Đã điểm danh Shopee Xu",
        message: `Nhận ${amount ?? 100} xu thành công. Số dư: ${balance ?? "?"} xu.`,
      });
    }
  }

  const fromAutoTab = sender.tab && sender.tab.id === autoTabId;
  if (fromAutoTab && (status === "claimed" || blocker)) {
    if (blocker) {
      chrome.notifications.create("so-pii-blocked", {
        type: "basic", iconUrl: ICON, priority: 2,
        title: "🪙 So-pii-ext dừng tự động",
        message: blocker === "B05"
          ? "Shopee báo B05 (hoạt động bất thường). Đã dừng, không thử lại."
          : "Shopee yêu cầu xác minh/captcha. Bấm để mở trang và xử lý tay nhé.",
      });
    }
    finishAutoTab(blocker ? "blocked" : "claimed");
  }
});
