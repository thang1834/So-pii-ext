// Pure state detection for the Shopee VN coins page.
// Selectors/text verified live on 2026-12-16 (see docs/dom-selectors.md in
// thang1834/So-pii-ext): claim button "Nhận ngay {n} xu" becomes
// "Quay lại vào ngày mai để nhận {n} xu" after a successful claim, and the
// balance is the text of a[href="/coins"]. No toast appears, and the generic
// text "Đã nhận" must NOT be used (legacy bot false-positive).
(function (root) {
  function normalize(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }

  // buttonTexts: array of visible button texts; balanceText: string|null.
  function detectState(buttonTexts, balanceText) {
    const texts = (buttonTexts || []).map(normalize);
    const balanceRaw = normalize(balanceText).replace(/[.,\s]/g, "");
    const balance = /^\d+$/.test(balanceRaw) ? Number(balanceRaw) : null;

    for (const text of texts) {
      const claimed = text.match(/^Quay lại vào ngày mai để nhận\s+(\d+)\s+xu$/s);
      if (claimed) {
        return { status: "claimed", amount: Number(claimed[1]), balance };
      }
    }
    for (const text of texts) {
      const claimable = text.match(/^Nhận ngay (\d+) xu$/);
      if (claimable) {
        return { status: "claimable", amount: Number(claimable[1]), balance };
      }
    }
    return { status: "unknown", amount: null, balance };
  }

  // Calendar date in Vietnam, YYYY-MM-DD, regardless of device timezone.
  function vnDateKey(now = new Date()) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  }

  // Stop conditions: never click/retry when Shopee asks for verification
  // or reports abnormal activity. B04 = already claimed (possibly linked
  // account), B05 = abnormal tool activity.
  function detectBlocker(pageText) {
    const text = normalize(pageText);
    if (/\bB05\b|hoạt động bất thường|abnormal/i.test(text)) return "B05";
    if (/\bB04\b/.test(text)) return "B04";
    if (/Security check|Verify by Email|Please slide to complete the puzzle|Log in to continue/i.test(text)) return "verify";
    return null;
  }

  // One automatic attempt per VN day. A manual "run now" (force) may retry,
  // but never after today is already claimed.
  function shouldAutoClaim({ today, lastClaimedDate, lastAttemptDate, force }) {
    if (lastClaimedDate === today) return false;
    if (force) return true;
    return lastAttemptDate !== today;
  }

  const api = { normalize, detectState, vnDateKey, detectBlocker, shouldAutoClaim };
  root.SoPiiDetect = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
