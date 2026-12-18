# 05 — Vận hành So-pii-ext

Theo mẫu LMS docs/05-operations, rút gọn. Cập nhật: 18/12/2026 (giờ VN).

## Triển khai

Worker chạy trên VPS (`vps/`), lịch theo Asia/Saigon; token Telegram và chat id ở biến môi trường, không commit vào repo.

## Theo dõi

Log mỗi lần nhắc: thời gian VN, mốc, kết quả gửi; kiểm tra log khi không nhận được tin.

## Bảo mật

- Không lưu mật khẩu/cookie Shopee.
- Không tự động đăng nhập hay vượt CAPTCHA.
- Thu hồi token bot ngay khi nghi lộ.

## Sự cố thường gặp

Nhắc sai giờ → kiểm tra múi giờ VPS; không có tin → kiểm tra token/chat id và log worker.
