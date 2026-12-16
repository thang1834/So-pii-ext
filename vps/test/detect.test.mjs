import assert from "node:assert/strict";
import { detectState, detectBlocker, shouldAttempt, vnDateKey } from "../lib/detect.mjs";

assert.deepEqual(detectState(["Nhận ngay 100 xu"], "0"),
  { status: "claimable", amount: 100, balance: 0 });
assert.deepEqual(detectState(["Quay lại vào ngày mai để nhận 100 xu"], "100"),
  { status: "claimed", amount: 100, balance: 100 });
assert.equal(detectState(["Đã nhận", "Nhận ngay 100 xu"], "0").status, "claimable");
assert.equal(detectBlocker("Lỗi B05"), "B05");
assert.equal(detectBlocker("", "https://shopee.vn/verify/ivs"), "verify");
assert.equal(detectBlocker("Nhận ngay 100 xu Đăng nhập"), null);
assert.equal(vnDateKey(new Date("2026-12-16T18:30:00Z")), "2026-12-17");
assert.equal(shouldAttempt({ today: "2026-12-17", lastClaimedDate: "2026-12-16", lastAttemptDate: "2026-12-17", force: false }), false);
assert.equal(shouldAttempt({ today: "2026-12-17", lastClaimedDate: "2026-12-17", lastAttemptDate: null, force: true }), false);
console.log("so-pii-ext vps detect tests: OK");
