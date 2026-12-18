# ADR 0001 — Nhắc qua Telegram, không tự động đăng nhập Shopee

- Ngày: 18/12/2026 (giờ VN)
- Trạng thái: Đã chấp nhận

## Bối cảnh

Cần nhắc check-in xu đúng mốc mà không lưu thông tin đăng nhập Shopee và không vi phạm điều khoản nền tảng.

## Quyết định

Worker theo lịch Asia/Saigon gửi tin nhắc qua Telegram Bot API; người dùng tự check-in. Không tự động đăng nhập, không lưu mật khẩu/cookie, không vượt CAPTCHA.

## Hệ quả

An toàn và đơn giản; đổi lại không tự động hóa được bước check-in. Seller Open Platform chỉ đánh giá ở GĐ3 bằng ADR mới nếu cần.
