const COINS_URL = "https://shopee.vn/shopee-coins/?scenario=1";

document.getElementById("open").addEventListener("click", () => {
  chrome.tabs.create({ url: COINS_URL });
});
document.getElementById("run").addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "so-pii-run-now" });
  window.close();
});

const autoEl = document.getElementById("auto");
chrome.storage.local
  .get(["lastStatus", "lastBalance", "lastClaimedDate", "autoEnabled"])
  .then((data) => {
    autoEl.checked = data.autoEnabled !== false;
    const statusEl = document.getElementById("status");
    const balanceEl = document.getElementById("balance");
    if (data.lastStatus === "claimed") {
      statusEl.textContent = `Đã điểm danh hôm nay (${data.lastClaimedDate || ""}). Mai 08:00 tự nhận tiếp.`;
    } else if (data.lastStatus === "claimable") {
      statusEl.textContent = "Đang có xu chờ nhận.";
    }
    if (typeof data.lastBalance === "number") {
      balanceEl.textContent = `Số dư lần cuối thấy: ${data.lastBalance} xu.`;
    }
  });
autoEl.addEventListener("change", () => {
  chrome.storage.local.set({ autoEnabled: autoEl.checked });
});
