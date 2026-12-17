// Pure state detection, same rules as extension/detect.js.
// Verified live 2026-12-16: "Nhận ngay {n} xu" -> "Quay lại vào ngày mai
// để nhận {n} xu", balance text in a[href="/coins"], no toast.
export function normalize(text) {
  return String(text || "").replace(/\s+/g, " ").trim();
}

export function detectState(buttonTexts, balanceText, pageText = "") {
  const texts = (buttonTexts || []).map(normalize);
  const balanceRaw = normalize(balanceText).replace(/[.,\s]/g, "");
  const balance = /^\d+$/.test(balanceRaw) ? Number(balanceRaw) : null;
  for (const text of texts) {
    const claimed = text.match(/^Quay lại vào ngày mai để nhận\s+(\d+)\s+xu$/s);
    if (claimed) return { status: "claimed", amount: Number(claimed[1]), balance };
  }
  // After claiming, the label may no longer be a <button> (verified
  // 2026-12-17: balance 200, label wrapped, not in button texts).
  const claimedPage = normalize(pageText).match(/Quay lại vào ngày mai để nhận\s+(\d+)\s+xu/);
  if (claimedPage) return { status: "claimed", amount: Number(claimedPage[1]), balance };
  for (const text of texts) {
    const claimable = text.match(/^Nhận ngay (\d+) xu$/);
    if (claimable) return { status: "claimable", amount: Number(claimable[1]), balance };
  }
  return { status: "unknown", amount: null, balance };
}

export function detectBlocker(pageText, url = "") {
  const text = normalize(pageText);
  if (/\bB05\b|hoạt động bất thường|abnormal/i.test(text)) return "B05";
  if (/\bB04\b/.test(text)) return "B04";
  if (/\/verify\//.test(url)) return "verify";
  if (/Security check|Verify by Email|Please slide to complete the puzzle|Log in to continue|Đăng nhập/i.test(text)
      && !/Nhận ngay \d+ xu|Quay lại vào ngày mai/.test(text)) return "verify";
  return null;
}

export function vnDateKey(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

export function shouldAttempt({ today, lastClaimedDate, lastAttemptDate, force }) {
  if (lastClaimedDate === today) return false;
  if (force) return true;
  return lastAttemptDate !== today;
}
