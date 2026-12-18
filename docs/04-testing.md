# 04 — Kiểm thử So-pii-ext

Theo mẫu LMS docs/04-testing, rút gọn. Cập nhật: 18/12/2026 (giờ VN).

## Phạm vi test

- Lịch nhắc: mốc giờ VN, qua nửa đêm, giờ yên lặng.
- Gửi Telegram: thành công, lỗi mạng, token sai (không lộ token trong log).
- Chống gửi lặp: một mốc chỉ một tin trong 15 phút.
- Extension (GĐ2): popup hiển thị đúng trạng thái, không tự bấm.

## Cách chạy

Chạy test tự động trong repo trước mỗi commit; test thủ công gửi tin thật vào chat thử trước khi bật lịch chính.

## Tiêu chí đạt

Không nhắc sai giờ VN, không spam, log đủ để đối chiếu.
