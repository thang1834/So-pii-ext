# So-pii-ext extension — tự động điểm danh Shopee Xu

Extension chạy trong trình duyệt của chính chủ tài khoản (Chrome/Cốc Cốc),
dùng phiên đăng nhập Shopee sẵn có. Selector/text kiểm chứng thật ngày
16/12/2026: nút "Nhận ngay 100 xu" → "Quay lại vào ngày mai để nhận 100 xu",
số dư ở `a[href="/coins"]`, không có toast (xem `docs/dom-selectors.md`).

## Nó làm gì
- **08:00 mỗi ngày** (giờ máy): tự mở trang xu ở tab nền, bấm
  "Nhận ngay … xu" **đúng một lần**, kiểm chứng nút đổi text/số dư tăng,
  đóng tab và báo thông báo kết quả.
- Mở trình duyệt sau 08:00 mà hôm nay chưa điểm danh: tự chạy bù một lần.
- Popup có công tắc bật/tắt tự động và nút "Nhận xu ngay bây giờ".
- Badge hiện số xu đang chờ / dấu ✓ khi đã nhận.
- **Dừng, không thử lại** khi gặp captcha, xác minh danh tính (IVS/OTP),
  lỗi B04 (đã nhận, có thể qua tài khoản liên kết) hoặc B05 (hoạt động
  bất thường) — báo thông báo để chủ tài khoản xử lý tay.
- Chỉ lưu ngày đã điểm danh/lần thử cuối + số dư lần cuối thấy.
  Không đọc/lưu mật khẩu, cookie hay token.

## Điều kiện để tự động chạy
- Trình duyệt phải đang mở (hoặc mở lại sau 08:00) và Shopee còn đăng nhập.
  Máy tắt/trình duyệt đóng lúc 08:00 thì lượt đó chạy bù khi mở trình duyệt.
- Phiên hết hạn hoặc Shopee đòi xác minh: extension dừng và báo, không tự
  đăng nhập thay.

## Cài đặt (Chrome / Cốc Cốc)
1. Mở `chrome://extensions` (Cốc Cốc: trang quản lý tiện ích tương ứng).
2. Bật "Chế độ nhà phát triển" (Developer mode).
3. "Tải tiện ích đã giải nén" (Load unpacked) → chọn thư mục `extension/` này.
4. Mở trang xu một lần, đăng nhập như bình thường. Từ hôm sau 08:00 tự nhận.

## Test
```bash
node test/detect.test.mjs
```

## Chưa kiểm chứng
- Chưa chạy thật trong Chrome/Cốc Cốc của Walter; cần một lượt mở trang thật
  để xác nhận DOM khớp selector role/text đã ghi.
- Icon thông báo đang dùng ảnh 1px tạm.
