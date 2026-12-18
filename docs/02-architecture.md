# 02 — Kiến trúc So-pii-ext

Theo mẫu LMS docs/02-architecture, rút gọn. Cập nhật: 18/12/2026 (giờ VN).

## Thành phần

- `extension/`: extension trình duyệt theo dõi xu/game (GĐ2).
- `worker/`: lịch nhắc và gửi Telegram (GĐ1).
- `vps/`: cấu hình triển khai worker trên VPS.
- `docs/`: tài liệu mẫu LMS rút gọn.

## Luồng chính

Lịch (giờ VN) → worker kiểm tra mốc check-in → Telegram Bot API → người dùng tự check-in trên Shopee.

## Nguyên tắc

- Không lưu mật khẩu/cookie Shopee; token Telegram chỉ ở biến môi trường.
- Múi giờ chuẩn: Asia/Saigon; mọi lịch ghi rõ giờ VN.
- Mỗi lần nhắc có log thời gian và kết quả gửi.

## API ngoài

Telegram Bot API (gửi tin); seller Open Platform chỉ đánh giá ở GĐ3.
