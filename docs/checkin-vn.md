# Đào sâu: điểm danh xu Shopee VN — 16/12/2026

Câu hỏi gốc: vì sao chưa có repo điểm danh xu Shopee VN sẵn dùng, và nếu tự làm thì hướng nào khả thi?
Khảo sát nền: [refer.md](refer.md). Tài liệu này chỉ phân tích, không thử bằng tài khoản thật,
không trích token, không né captcha/OTP/chống gian lận.

## 1. Bản chất tính năng ở VN
- Shopee VN mô tả "Săn Xu Mỗi Ngày" là tính năng **trên ứng dụng Shopee**; điểm danh bằng nút
  "Nhấn để nhận ngay Xu" trong app. Tài liệu chính thức không nhắc đường điểm danh trên web máy tính.
- Mức thưởng phổ biến được Shopee Blog nêu: khoảng 100 xu/ngày, ngày thứ 7 liên tiếp 200 xu
  (tuỳ chương trình/tài khoản). 1 xu = 1 VNĐ khi thanh toán hợp lệ.
- Xu cấp từ 15/01/2026 có hạn 2 tháng, hết hạn cuối tháng thứ hai — tích luỹ dài hạn không có ý nghĩa.
- Kinh tế học: ~800 xu/tuần ≈ 3.400 xu/tháng ≈ 3.400 VNĐ/tháng nếu chỉ điểm danh thường.
  Bất kỳ hướng tự động nào cũng phải cân với con số này và rủi ro tài khoản.
- Lỗi B04: xu hôm nay đã được lấy (kể cả tài khoản liên kết). Lỗi B05: tài khoản có dấu hiệu
  bất thường / công cụ hỗ trợ không hợp lệ → không nhận được xu. Đây là rủi ro trung tâm.

## 2. Hai mô hình repo nước ngoài, và vì sao không bê về VN được
### Đài Loan — wdzeng/shopee-coins-bot (460 sao, archived 2023)
- Mô hình: trình duyệt Chromium thật (Selenium) trong Docker/GitHub Actions, vào trang xu của
  shopee.tw và thao tác như người dùng; xác thực ưu tiên cookie phiên, dự phòng tài khoản/mật khẩu.
- Có mã thoát riêng cho: đã nhận hôm nay, cần SMS, cần email, gặp captcha/puzzle, bị từ chối đăng nhập.
  Tức là ngay ở thị trường "dễ" hơn, thách thức xác minh là chuyện thường, bot chỉ biết dừng/báo.
- Không dùng lại cho VN: archived từ 2023, trang xu/endpoint của TW khác VN, và VN điểm danh trong app
  chứ không rõ có trang web tương đương để trình duyệt bấm hay không.

### Indonesia — ghufr/shopee-coin-miner (45 sao, cũ)
- Mô hình: gọi thẳng API nội bộ của app bằng token phiên trích từ app di động; token ngắn hạn
  được làm mới bằng token dài hạn hơn, cả hai đều tương đương quyền vào tài khoản.
- README tự cảnh báo vi phạm điều khoản, có thể bị khoá/mất xu. Chỉ hỗ trợ shopee.co.id.
- Không dùng lại cho VN: phải trích token từ app (rủi ro bảo mật, thường cần can thiệp thiết bị),
  endpoint/chữ ký của VN chưa kiểm chứng, và đây là hướng rủi ro B05/khoá cao nhất.

### Extension Đài Loan mới (0 sao, 11–12/2026)
- Tín hiệu đáng chú ý: người ta vẫn làm extension chạy trong trình duyệt của chính người dùng,
  dùng phiên đăng nhập sẵn có, thay vì lưu mật khẩu/cookie lên server. Repo còn quá mới, chỉ TW,
  chưa được cộng đồng kiểm chứng — chỉ tham khảo hướng kiến trúc.

## 3. Lớp chống bot của Shopee (vì sao Worker gọi API thô khó chạy)
Các ghi chép công khai 2026 về Shopee web (MY/ID) cho thấy, ở mức khái quát:
- Request API web cần header chống bot do JS bị làm rối trong trang sinh ra, gắn với phiên/IP/UA;
  cookie lấy ra dùng lại từ nơi khác (IP/UA khác) thường bị 403 hoặc hết hạn nhanh.
- Trình duyệt headless bị nhận diện qua fingerprint sâu hơn `navigator.webdriver`
  (canvas/TLS/audio...), API có thể bị chặn lặng lẽ hoặc đẩy sang trang verify/captcha.
- Dự án MCP còn bảo trì (Indonesia) chọn lái Chromium thật đã đăng nhập, và khi anti-bot kích hoạt
  thì **dừng chờ người dùng giải captcha**, không cố vượt.
Hệ quả: Cloudflare Worker (IP datacenter, không trình duyệt, không sinh được header chống bot)
là nơi yếu nhất để gọi API điểm danh. VPS trình duyệt thật khá hơn về fingerprint nhưng IP
datacenter vẫn bất thường. Máy/trình duyệt của chính người dùng là môi trường "giống người thật" nhất.

## 4. Ma trận hướng triển khai cho VN
| Hướng | Cách hoạt động | Khả thi | Rủi ro chính |
|---|---|---|---|
| A. Nhắc Telegram + bấm tay trong app (đã dựng khung) | Worker cron 08:00 VN gửi Telegram | Cao, làm ngay | Gần như không; tốn 1 lần bấm/ngày |
| B. Extension trong trình duyệt của Walter (đúng tên So-pii-ext) | Extension nhắc/mở đúng trang, người dùng xác nhận bấm; chỉ tự động hoá nếu web VN có trang điểm danh | Trung bình, cần kiểm chứng web có điểm danh không | Thấp nếu người dùng bấm; tự bấm thay vẫn có rủi ro điều khoản |
| C. Trình duyệt thật trên VPS/máy nhà, phiên đăng nhập sẵn | Playwright/Chromium profile bền, cron hằng ngày, báo Telegram | Kỹ thuật trung bình, bảo trì cao | IP/phiên bất thường, captcha/OTP, B05; phiên hết hạn phải đăng nhập lại tay |
| D. Worker/VPS gọi API bằng cookie/token lưu secret | Lưu phiên Shopee trên server, gọi endpoint điểm danh | Thấp, chưa chứng minh được cho VN | Lộ secret = lộ tài khoản; token gắn IP/UA; B05/khoá cao nhất |
| E. Tự động hoá trên điện thoại (app thật) | Macro/accessibility trên máy Android của Walter | Trung bình về kỹ thuật | Dễ bị ghi nhận công cụ bất thường trên thiết bị (đúng mô tả B05); máy phải luôn sẵn sàng |

## 5. Kiểm chứng thực tế 16/12/2026 và điều còn chưa biết
1. **Đã kiểm chứng:** trang `https://shopee.vn/shopee-coins/?scenario=1` còn hoạt động sau
   đăng nhập web; nút "Nhận ngay 100 xu" khả dụng, không B04/B05 khi chỉ quan sát.
   Chưa đăng nhập thì bị chuyển sang `/verify/traffic/error`; đăng nhập từ trình duyệt cloud
   phải qua xác minh email (IVS) + captcha trượt + OTP do Walter tự xử lý.
   Chi tiết: [legacy-review.md](legacy-review.md).
2. **Đã kiểm chứng trên tài khoản của Walter:** chuỗi 7 ngày đều +100 xu/ngày
   (ngày 7 cũng +100, không phải 200 như một số mô tả chung); số dư lúc quan sát là 0.
3. Deep link mở thẳng trang Săn Xu trong app từ Telegram có hoạt động không
   (để tin nhắn nhắc việc bấm một phát tới đúng chỗ)?
4. Nếu thử hướng B/C: chỉ 1 tài khoản của Walter, dừng ngay khi gặp captcha/OTP/B05,
   không thử lại dồn dập, không nhiều tài khoản, không trích token/root máy.

## 6. Đề xuất thứ tự
1. Chạy hướng A (Telegram) trước — giá trị chính là không quên chuỗi 7 ngày.
2. Kiểm chứng mục 5.1–5.3 bằng quan sát thủ công; nếu web có điểm danh, mới thiết kế extension B
   theo kiểu "mở đúng chỗ + người dùng xác nhận".
3. Chỉ cân nhắc C khi lợi ích thực tế lớn hơn ~3.400 VNĐ/tháng hoặc có chương trình xu lớn,
   và chấp nhận bảo trì phiên/captcha.
4. Không làm D/E và không trích token từ app.
