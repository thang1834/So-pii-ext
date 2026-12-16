# Rà soát code cũ của Walter (upload 16/12/2026)

Phạm vi: 8 file TypeScript (~1.942 dòng: bot, captcha-solver, checkin, exit-code, index,
session, text, util) + `captcha_solving_flow.md`. Các file `.js`/`.d.ts` kèm theo là sản phẩm
build, không nên commit. Thiếu `package.json`/`tsconfig` và thư mục `assets/captcha-templates`
nên bộ code này không chạy lại nguyên trạng được. Code cũ **không** được đưa nguyên văn lên
repo public này (có module giải captcha/giả lập dấu vết trình duyệt, nguồn gốc chuyển đổi từ
dự án Howkteam chưa rõ license); tài liệu này chỉ ghi kết quả rà soát.

## Điểm dùng lại được
- Kiến trúc module rõ: CLI (commander) → bot điều phối → session/checkin/captcha, hằng số
  selector/text tiếng Việt tách riêng (`text.ts`), exit code chuẩn cho cron/CI, chụp màn hình khi lỗi.
- Xác minh sau khi bấm (post-click verification) và đóng pop-up trước/sau khi bấm.
- Kiểm tra đăng nhập hai lớp (avatar/navbar + cookie phiên), nhận diện trang verify/IVS,
  màn hình "Vui lòng thử lại sau", phân loại captcha 1D slider vs 2D drag-drop và
  **chờ người dùng giải tay tối đa 10 phút** khi tự động không xong.
- Bằng chứng thực tế quan trọng: trang xu trên web có tồn tại theo kinh nghiệm của Walter —
  `https://shopee.vn/shopee-coins/?scenario=1` — bổ sung cho mục "chưa biết" trong
  [checkin-vn.md](checkin-vn.md). Vẫn cần xác nhận lại hiện tại trang này còn nút điểm danh không.

## Vì sao có thể "chưa ok" — lỗi/giới hạn tìm thấy khi đọc code
1. **storageState lưu mà không nạp**: `session.ts` chỉ ghi log nếu file tồn tại;
   `launchPersistentContext` không dùng `storageStatePath`. Mất profile là mất phiên,
   dù đã lưu storageState. Đồng thời `init()` không mở trang nào trước khi kiểm tra đăng nhập.
2. **Nhận diện thành công dễ dương tính giả**: danh sách text "đã nhận" chứa cụm quá chung
   ("Đã nhận") có thể xuất hiện ở nhiệm vụ khác trên trang; nút biến mất/đổi nhãn cũng được
   coi là thành công. Không đối chiếu số dư xu trước/sau, không đọc phản hồi mạng,
   và **không nhận diện lỗi B04/B05** — B05 có thể bị báo nhầm thành công/thất bại chung chung.
3. **Nút bấm có thể nhầm**: locator "Nhận ngay" lấy phần tử đầu tiên khớp kích thước,
   trang xu có nhiều nút nhận thưởng/voucher/game khác nhau.
4. **Nút "Thử Lại" quá rộng**: selector gồm cả `button.btn-solid-primary` và điều kiện OR,
   có thể bấm nút chính của trang khác hoặc reload lặp.
5. **Vòng lặp captcha không giới hạn thực tế**: mỗi vòng chờ lại gọi solver một lần nữa
   trong suốt 10 phút, dễ làm anti-bot nặng thêm. Captcha 2D không tự giải được.
   Cờ `--no-sms` được parse nhưng không được dùng; `timeoutMs` không truyền vào checkin.
6. **Giả lập dấu vết trình duyệt tự chế** (webdriver/plugins/UA cố định/vị trí cố định)
   dễ không nhất quán với trình duyệt thật — hướng này nên bỏ, thay bằng profile thật
   của người dùng và người dùng xác nhận khi có thách thức.
7. **Bảo mật**: `storageState.json` + thư mục profile tương đương quyền vào tài khoản;
   log in tên đăng nhập; ảnh chụp lỗi có thể chứa thông tin cá nhân.
   Đã bổ sung các mục này vào `.gitignore` của repo.
8. Chưa có: thông báo Telegram, lịch chạy, test, đối chiếu số dư, xử lý B04/B05.

## Test lại 16/12/2026 17:50–17:56 (không dùng tài khoản thật)
- Cài dependency còn thiếu (commander, dotenv, playwright, pngjs, typescript) trong thư mục
  test riêng: `tsc --strict --noEmit` **xanh**, biên dịch ra JS và `node dist/index.js --help` chạy đúng.
- Chạy bot thật trong môi trường cloud này: dừng ở khởi tạo trình duyệt (exit 99) vì chưa có
  Chromium của Playwright và tải browser bị chặn/thất bại; chưa tới bước đăng nhập/điểm danh.
  Đây là giới hạn môi trường test, chưa kết luận được về máy Windows của Walter.
- Mock test trang điểm danh: khi trang chứa chữ "Đã nhận" ở nhiệm vụ khác trong lúc nút
  "Nhận ngay 100 xu" vẫn còn, code trả `ALREADY_RECEIVED (1)` mà không bấm — xác nhận lỗi
  dương tính giả ở mục 2 bằng test chạy thật, không chỉ đọc code.
- Kiểm tra tĩnh xác nhận: không có xử lý B04/B05, `storageState` không được nạp,
  cờ `noSms` không được dùng ngoài parse/gán.
- Mở thật `https://shopee.vn/shopee-coins/?scenario=1` chưa đăng nhập (17:56, trình duyệt cloud):
  route còn tồn tại (tiêu đề "Coins Rewards Page") nhưng bị chuyển hướng sang
  `/verify/traffic/error?...&is_logged_in=false&next=<trang xu>` với thông báo yêu cầu đăng nhập,
  không thấy nút điểm danh/số xu. Chưa xác nhận được giao diện sau đăng nhập.
- Đăng nhập thật trong trình duyệt cloud (18:04–18:07, Walter nhập mật khẩu qua thẻ bảo mật,
  gửi biểu mẫu một lần): Shopee chuyển sang `/verify/ivs` "Security check", yêu cầu
  "Verify by Email Link" hoặc "Verify by Email OTP". Đã dừng tại đó theo giới hạn đã chốt,
  chưa vào được trang xu. Đây là bằng chứng trực tiếp khâu vướng chính là xác minh danh tính
  khi đăng nhập từ môi trường lạ, trước cả captcha/nút điểm danh.
- Chọn "Verify by Email OTP" một lần (18:09–18:10): Shopee sang `/verify/email` nhưng hiện
  captcha trượt ghép hình "Please slide to complete the puzzle" trước khi gửi/hiển thị mã;
  chưa xác nhận mã đã gửi, chưa thấy địa chỉ che mờ hay ô nhập mã. Đã dừng, không tự giải.
- Walter tự kéo captcha + nhập OTP khi tiếp quản trình duyệt: đăng nhập thành công, Shopee tự
  về `shopee-coins/?scenario=1&is_from_login=true`. Trang điểm danh web còn hoạt động thật:
  khối 7 ngày đều +100 xu (ngày 7 cũng +100 trên tài khoản này), số dư 0, nút cam
  "Nhận ngay 100 xu" khả dụng, hôm nay chưa điểm danh, không pop-up/B04/B05.
  Nhãn khớp selector text cũ ("Nhận ngay"), không có text "Điểm danh/Đã điểm danh".
  Chưa bấm nhận xu trong lần test này.
- Walter cho phép bấm thật một lần (18:16): nhận thành công, số dư 0 → 100, nút đổi thành
  "Quay lại vào ngày mai để nhận 100 xu", ô Hôm nay có dấu tick, không toast, không B04/B05.
  Selector role/text/href ghi tại [dom-selectors.md](dom-selectors.md); class/id thô không
  lấy được bằng công cụ trình duyệt hiện có.

## Kết luận tham khảo cho So-pii-ext
- Giữ lại: cấu trúc module, exit code, selector/text constants, post-click verification
  (nâng cấp bằng số dư trước/sau + B04/B05), screenshot khi lỗi, chờ người dùng khi có thách thức.
- Bỏ: giải captcha tự động, giả lập dấu vết trình duyệt, đăng nhập bằng mật khẩu lưu sẵn.
- Hướng extension/trình duyệt của chính Walter + Telegram nhắc việc vẫn là hướng chính;
  code cũ này là bằng chứng hướng Playwright trên máy cá nhân từng được thử và vướng
  chủ yếu ở xác minh/captcha, không phải ở nút điểm danh.
