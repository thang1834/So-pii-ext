// So-pii-ext reminder Worker.
// Deliberately stores NO Shopee credential/cookie and never calls Shopee APIs:
// it sends a Telegram reminder so the account owner taps "receive coins"
// in the real Shopee app. See ../../docs/refer.md and ../../docs/checkin-vn.md.

export function buildReminder(now = new Date()) {
  const vn = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "full",
  }).format(now);
  return [
    "🪙 Điểm danh Shopee Xu",
    `${vn}: mở Shopee > Săn Xu Mỗi Ngày > Nhấn để nhận ngay Xu.`,
    "https://shopee.vn/",
  ].join("\n");
}

export async function sendReminder(env, fetchImpl = fetch) {
  const text = buildReminder();
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return { sent: false, reason: "TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID secret not set" };
  }
  const res = await fetchImpl(
    `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text,
        disable_web_page_preview: true,
      }),
    },
  );
  return { sent: res.ok, status: res.status };
}

export default {
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(sendReminder(env));
  },
  async fetch(request, _env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return Response.json({ ok: true, service: "so-pii-ext-reminder" });
    }
    return new Response("Not found", { status: 404 });
  },
};
