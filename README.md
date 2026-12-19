# So-pii-ext

Công cụ hỗ trợ Shopee cho tài khoản của chính chủ sở hữu: **extension tự động điểm danh nhận xu mỗi ngày** trong trình duyệt của chủ tài khoản, Worker nhắc qua **Telegram** dự phòng, nghiên cứu tính khả thi mở rộng (game lấy xu, quản lý bán hàng seller).

> Trạng thái 20/12/2026: đang tạm dừng (parked) — chỉ tiếp tục khi Walter nhắn trực tiếp trong phiên Shopee. Trang điểm danh web đã kiểm chứng thật 16/12/2026 (nhận 100 xu, số dư 0 → 100). Bản cài trên VPS Bá Nin đã gỡ bỏ hoàn toàn ngày 18/12/2026 theo lệnh Walter (timer/service, `/opt/so-pii-ext` gồm profile/cookies và stack VNC đã xoá, đã kiểm chứng không còn); extension trong `extension/` chưa cài vào Cốc Cốc. Không tự giải slider captcha — gặp captcha/xác minh/B04/B05 thì dừng, xử lý tay. Không lưu cookie/token/mật khẩu Shopee ở bất kỳ đâu trong repo này.

## Tài liệu
- [docs/refer.md](docs/refer.md) — khảo sát các repo GitHub liên quan tới Shopee (điểm danh/xu, game, seller/Open Platform, affiliate, scraper) và đánh giá khả thi.
- [docs/checkin-vn.md](docs/checkin-vn.md) — đào sâu điểm danh xu Shopee VN: vì sao chưa có repo sẵn dùng, các hướng triển khai và rủi ro.
- [docs/legacy-review.md](docs/legacy-review.md) — rà soát code Playwright cũ của Walter: phần dùng lại được, lỗi khiến nó chưa ổn, phần nên bỏ.
- [docs/dom-selectors.md](docs/dom-selectors.md) — selector trang điểm danh ghi từ lần bấm thật 16/12/2026: nút nhận xu, trạng thái đã nhận, số dư.

## Extension tự động điểm danh
`extension/` là extension Chrome/Cốc Cốc: 08:00 mỗi ngày tự mở trang xu ở tab nền, bấm "Nhận ngay … xu" đúng một lần, kiểm chứng số dư, đóng tab và báo kết quả. Mở trình duyệt sau 08:00 sẽ chạy bù. Dừng không thử lại khi gặp captcha/xác minh/B04/B05. Cài bằng Load unpacked thư mục `extension/` (chi tiết trong [extension/README.md](extension/README.md)) — hiện chưa cài vào Cốc Cốc.

## Bản VPS headed Xvfb (đã gỡ 18/12/2026 — chỉ còn code tham khảo, không đang chạy)
`vps/` từng chạy ngầm trên VPS: Chromium headed trên màn hình ảo Xvfb (không headless), profile đăng nhập bền, systemd timer 08:00 giờ Việt Nam, mỗi ngày bấm đúng một lần và báo Telegram; gặp captcha/xác minh/B04/B05 thì dừng chụp màn hình báo, không tự giải. Đăng nhập lần đầu làm tay qua noVNC bind localhost. Chi tiết: [vps/README.md](vps/README.md).

## Worker nhắc việc qua Telegram
`worker/` là Cloudflare Worker chạy cron **08:00 giờ Việt Nam** mỗi ngày (01:00 UTC), gửi tin nhắn Telegram nhắc mở Shopee > Săn Xu Mỗi Ngày. Worker không gọi API Shopee và không giữ credential Shopee.

### Cài đặt
1. Tạo bot với [@BotFather](https://t.me/BotFather) (`/newbot`), lấy bot token. **Không dán token vào chat/repo.**
2. Nhắn một tin cho bot, rồi lấy `chat.id` của bạn (ví dụ qua `https://api.telegram.org/bot<TOKEN>/getUpdates` trên máy của bạn).
3. Đặt secret cho Worker:
   ```bash
   cd worker
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   npx wrangler deploy
   ```
4. Kiểm tra: `node test/index.test.mjs` (test mock, không gửi Telegram thật).

## Nguyên tắc
- Không trích/lưu token đăng nhập Shopee, không né captcha/OTP/chống gian lận.
- Shopee có thể ghi nhận công cụ tự động là bất thường (lỗi B05) — mọi hướng tự động hoá đều phải cân nhắc rủi ro tài khoản/xu trước khi làm.
- Quản lý bán hàng, nếu làm, đi qua Shopee Open Platform API chính thức.
