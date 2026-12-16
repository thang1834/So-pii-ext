import assert from "node:assert/strict";
import worker, { buildReminder, sendReminder } from "../src/index.js";

assert.match(buildReminder(new Date("2026-12-16T01:00:00Z")), /Săn Xu Mỗi Ngày/);

assert.equal((await sendReminder({})).sent, false);

let posted = null;
const ok = await sendReminder(
  { TELEGRAM_BOT_TOKEN: "test-token", TELEGRAM_CHAT_ID: "123" },
  async (url, init) => {
    posted = { url, body: JSON.parse(init.body) };
    return { ok: true, status: 200 };
  },
);
assert.equal(ok.sent, true);
assert.match(posted.url, /api\.telegram\.org\/bottest-token\/sendMessage/);
assert.equal(posted.body.chat_id, "123");
assert.match(posted.body.text, /Điểm danh Shopee Xu/);

const health = await worker.fetch(new Request("https://x/health"), {});
assert.equal(health.status, 200);
assert.deepEqual(await health.json(), { ok: true, service: "so-pii-ext-reminder" });

console.log("so-pii-ext worker tests: OK");
