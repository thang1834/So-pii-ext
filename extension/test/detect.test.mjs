import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { detectState, vnDateKey } = require("../detect.js");

// Live-verified states, 2026-12-16: before claim balance 0, after claim 100.
assert.deepEqual(
  detectState(["Nhận ngay 100 xu"], "0"),
  { status: "claimable", amount: 100, balance: 0 },
);
assert.deepEqual(
  detectState(["Quay lại vào ngày mai để nhận 100 xu"], "100"),
  { status: "claimed", amount: 100, balance: 100 },
);
// Legacy-bot false positive must not recur: generic "Đã nhận" elsewhere on
// the page while the claim button is still present means NOT claimed.
assert.equal(
  detectState(["Đã nhận", "Nhận ngay 100 xu"], "0").status,
  "claimable",
);
// Promo buttons must not be mistaken for the claim button.
assert.equal(detectState(["Nhận ngay", "NHẬN 1000 GIỌT NƯỚC NGAY"], "0").status, "unknown");
assert.equal(detectState([], null).status, "unknown");
// VN date key: 2026-12-16T18:30Z is already 2026-12-17 in Vietnam.
assert.equal(vnDateKey(new Date("2026-12-16T18:30:00Z")), "2026-12-17");

console.log("so-pii-ext extension detect tests: OK");

// Blockers and one-attempt-per-day guard.
const { detectBlocker, shouldAutoClaim } = require("../detect.js");
assert.equal(detectBlocker("Lỗi B05 hoạt động bất thường"), "B05");
assert.equal(detectBlocker("Security check — Verify by Email OTP"), "verify");
assert.equal(detectBlocker("Please slide to complete the puzzle"), "verify");
assert.equal(detectBlocker("Nhận ngay 100 xu"), null);
assert.equal(shouldAutoClaim({ today: "2026-12-17", lastClaimedDate: "2026-12-16", lastAttemptDate: "2026-12-16", force: false }), true);
assert.equal(shouldAutoClaim({ today: "2026-12-17", lastClaimedDate: "2026-12-16", lastAttemptDate: "2026-12-17", force: false }), false);
assert.equal(shouldAutoClaim({ today: "2026-12-17", lastClaimedDate: "2026-12-17", lastAttemptDate: null, force: true }), false);
assert.equal(shouldAutoClaim({ today: "2026-12-17", lastClaimedDate: "2026-12-16", lastAttemptDate: "2026-12-17", force: true }), true);
console.log("so-pii-ext auto-claim guard tests: OK");
