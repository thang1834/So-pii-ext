// Runs only on https://shopee.vn/shopee-coins/*
// Automatic mode (owner-enabled, default on): when the claim button is
// present and no blocker is visible, click it exactly once per VN day,
// then verify via button text flip and/or balance increase.
// Stops without clicking/retrying on captcha, identity verification,
// B04 or B05. Manual "run now" adds ?so_pii_force=1 to allow one retry.
(function () {
  const { detectState, detectBlocker, normalize, vnDateKey, shouldAutoClaim } =
    self.SoPiiDetect;
  const force = new URLSearchParams(location.search).has("so_pii_force");
  let lastSent = "";
  let clicked = false;
  let clickTimer = null;

  function readPage() {
    const buttons = Array.from(document.querySelectorAll("main button, button"));
    const texts = buttons.map((b) => normalize(b.innerText || b.textContent));
    const balanceEl = document.querySelector('main a[href="/coins"], a[href="/coins"]');
    const state = detectState(texts, balanceEl ? balanceEl.innerText : null);
    const blocker = detectBlocker(document.body ? document.body.innerText : "");
    const claimButton = buttons[texts.findIndex((t) => /^Nhận ngay \d+ xu$/.test(t))];
    return { state, blocker, claimButton };
  }

  function send(state, blocker) {
    const payload = { ...state, blocker, autoClicked: clicked };
    const key = JSON.stringify(payload);
    if (key === lastSent) return;
    lastSent = key;
    chrome.runtime.sendMessage({ type: "so-pii-state", state: payload }).catch(() => {});
  }

  async function maybeClick(state, blocker, claimButton) {
    if (clicked || blocker || state.status !== "claimable" || !claimButton) return;
    const today = vnDateKey();
    const data = await chrome.storage.local.get([
      "autoEnabled", "lastClaimedDate", "lastAttemptDate",
    ]);
    if (data.autoEnabled === false && !force) return;
    if (!shouldAutoClaim({
      today,
      lastClaimedDate: data.lastClaimedDate,
      lastAttemptDate: data.lastAttemptDate,
      force,
    })) return;
    // Record the attempt BEFORE clicking so a reload/crash cannot re-click.
    await chrome.storage.local.set({ lastAttemptDate: today });
    clicked = true;
    claimButton.style.outline = "3px solid #16a34a";
    claimButton.style.outlineOffset = "3px";
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => {
      const again = readPage();
      if (!again.blocker && again.state.status === "claimable" && again.claimButton) {
        again.claimButton.click();
      }
      setTimeout(scan, 2500);
      setTimeout(scan, 6000);
    }, 1500);
  }

  function scan() {
    const { state, blocker, claimButton } = readPage();
    if (claimButton) {
      claimButton.style.outline = "3px solid #16a34a";
      claimButton.style.outlineOffset = "3px";
    }
    if (state.status !== "unknown" || blocker) send(state, blocker);
    maybeClick(state, blocker, claimButton);
  }

  scan();
  let timer = null;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(scan, 400);
  }).observe(document.documentElement, {
    childList: true, subtree: true, characterData: true,
  });
})();
