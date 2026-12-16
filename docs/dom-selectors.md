# Selector trang điểm danh Shopee VN — ghi từ lần bấm thật 16/12/2026

Quan sát trên `https://shopee.vn/shopee-coins/?scenario=1` sau đăng nhập,
bấm "Nhận ngay 100 xu" đúng một lần (18:16). Công cụ trình duyệt chỉ phơi bày
cây accessibility (role/text/href/state), không lấy được class/id thô,
nên selector dưới đây dựa trên role + text + href — cũng là hướng bền nhất,
tránh class băm của Shopee.

## Trước khi nhận
- Nút nhận xu: `role=button`, text `Nhận ngay 100 xu` (dạng `Nhận ngay {n} xu`),
  nền cam, khả dụng. Accessible name = chính text nút, không aria-label riêng.
- Số dư xu: `role=link`, `href=/coins`, text `0`, ngay dưới tiêu đề
  "Coins Rewards Page", trên khối 7 ngày.
- Ô "Hôm nay": text `+100` / `Hôm nay`, viền đỏ, biểu tượng đồng xu, chưa tick.
  Các ô ngày không phải phần tử riêng trong cây accessibility.

## Sau khi nhận thành công (số dư 0 → 100, không toast/modal, không B04/B05)
- Nút đổi text thành `Quay lại vào ngày mai để nhận 100 xu`, nền xám,
  vẫn `role=button`, cây accessibility không phơi bày cờ disabled.
- Link số dư `href=/coins` đổi text `0` → `100`.
- Ô "Hôm nay": biểu tượng xu thành dấu tick ✓ trong vòng tròn, vẫn viền đỏ.
- URL không đổi.

## Selector đề xuất
| Mục đích | Selector |
|---|---|
| Nút nhận xu (chưa nhận) | `main button:has-text("Nhận ngay")` |
| Đã nhận hôm nay | `main button:has-text("Quay lại vào ngày mai")` |
| Số dư xu | `main a[href="/coins"]` rồi đọc text số |

## Bài học cho bot/extension
- Xác nhận thành công bằng **số dư tăng** + nút đổi sang "Quay lại vào ngày mai",
  không dựa vào chữ "Đã nhận" chung chung (lỗi dương tính giả của code cũ)
  và không trông chờ toast (lần này không có toast).
- Trạng thái đã nhận nhận diện bằng text nút, không bằng disabled.
