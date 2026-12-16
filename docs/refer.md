# Khảo sát GitHub về Shopee — 16/12/2026 17:34 +07

Khảo sát read-only trên GitHub công khai (không star/fork/clone, không lấy cookie/token).
Số sao/ngày là tại thời điểm xem; "Updated" trên tìm kiếm GitHub có thể khác ngày commit.

## Kết luận khả thi
| Việc | Khả thi | Ghi chú |
|---|---|---|
| Quản lý bán hàng qua Shopee Open Platform API chính thức | Cao | OAuth partner/shop, repo còn cập nhật 12/2026; cần xác minh điều kiện Partner + scope + VN |
| Affiliate qua Open API GraphQL chính thức | Cao | Cần được duyệt affiliate; hợp Worker/VPS |
| Theo dõi giá / scraper VN | Trung bình, tham khảo | Code cũ, dễ captcha/chặn; giới hạn tần suất, tôn trọng điều khoản |
| Điểm danh xu Shopee VN tự động | Chưa chứng minh được | Không có repo VN sẵn dùng còn bảo trì; rủi ro B05/khoá, captcha/OTP, chặn IP datacenter chưa kiểm chứng |
| Game lấy xu (farm/lucky/shake/live) | Thấp, không nên | Repo cũ/0 kết quả, anti-cheat, bot live viewer ID |
| Seller Center/chat/ads bằng cookie-trình duyệt | Không nên cho shop chính | Repo 1–3 sao, rủi ro khoá shop; ads/chat đi API chính thức nếu có scope |

## Repo đáng chú ý
### Điểm danh / xu
- [wdzeng/shopee-coins-bot](https://github.com/wdzeng/shopee-coins-bot) — 460 sao, TypeScript, MIT, archived 2023, chỉ Shopee Taiwan, cookie SPC_EC/mật khẩu. Tham khảo ý tưởng.
- [charlie0227/crawler_shopee](https://github.com/charlie0227/crawler_shopee) — 54 sao, Python/Selenium, commit thấy 07/2022, Taiwan, OTP thủ công. Tham khảo trình duyệt thật.
- [pajh103082/shopee-coins-daily-checkin-en](https://github.com/pajh103082/shopee-coins-daily-checkin-en) — 0 sao, extension Taiwan 11/2026, có cảnh báo điều khoản. Tín hiệu hướng extension local.
- [ghufr/shopee-coin-miner](https://github.com/ghufr/shopee-coin-miner) — 45 sao, chỉ Indonesia, token trích từ app, cảnh báo vi phạm điều khoản. Không nên dùng.

### Game
- [khanhnb/shopee-farm-bot](https://github.com/khanhnb/shopee-farm-bot) — 2 sao, MIT, games.shopee.vn, cũ từ ~2023, vướng token chống gian lận, phần tự tưới chưa xong. Chỉ tham khảo.
- "shopee lucky draw": 0 repo; "shopee live" chủ yếu bot viewer Indonesia. Không có nền để triển khai VN.

### Seller / Open Platform
- [congminh1254/shopee-sdk](https://github.com/congminh1254/shopee-sdk) — 255 sao, TypeScript, MIT, commit thấy 09/12/2026, Open API v2 (sản phẩm/đơn/logistics/thanh toán/voucher/ads/livestream), Node >= 22. Ưu tiên số 1 cho VPS; chưa xác minh VN trong 12 khu vực tuyên bố, Worker không cắm-là-chạy.
- [EcomPHP/shopee-php](https://github.com/EcomPHP/shopee-php) — 94 sao, PHP, Updated 11/12/2026. Thay thế nếu stack PHP; chưa kiểm tra sâu.
- Seller Center automation: [restu1865/ShopeeSmartMarketingBot](https://github.com/restu1865/ShopeeSmartMarketingBot) 3 sao, [sonaecom/Automate-Ecom-Store](https://github.com/sonaecom/Automate-Ecom-Store) 1 sao — nhỏ lẻ, không dùng cho shop chính.

### Khác
- [bcat95/shopee-aff](https://github.com/bcat95/shopee-aff) — 125 sao, tài liệu Affiliate VN: GraphQL chính thức + Data API bên thứ ba (cân nhắc riêng), mẫu PHP/Node/Postman.
- [duyet/pricetrack](https://github.com/duyet/pricetrack) — 140 sao, theo dõi giá Tiki/Shopee/Lotte, Updated 01/12/2026.
- [lthoangg/shopee-crawler](https://github.com/lthoangg/shopee-crawler) — 50 sao, Python, MIT, shopee.vn, code chính 2022, dễ captcha.
- [bintangtimurlangit/shopee-mcp](https://github.com/bintangtimurlangit/shopee-mcp) — 40 sao, MCP + trình duyệt đã đăng nhập, Indonesia, Updated 14/12/2026. Chỉ tham khảo ý tưởng AI/MCP.

## Thứ tự nên làm nếu triển khai
1. Seller Open Platform trên VPS (xác minh Partner/scope/VN trước), Worker chỉ làm webhook/ký nhẹ về sau.
2. Affiliate chính thức nếu cần link/giá/hoa hồng.
3. Theo dõi giá ở mức tham khảo, tần suất thấp.
4. Điểm danh xu: chỉ thử nghiệm tài khoản phụ, trình duyệt thật local/VPS, chấp nhận rủi ro; không hứa Worker chạy được.
5. Không làm: game farm/lucky/shake/live viewer, trích token app root, Seller Center cookie automation cho shop chính, chat/live multi-account.

## Chưa kiểm chứng
- Điều kiện đăng ký Partner VN, scope thực tế (order/product/logistics/ads/chat), SDK có gồm VN không.
- Endpoint/session điểm danh shopee.vn, tuổi thọ cookie, captcha/OTP, chặn IP datacenter — không thử bằng tài khoản thật trong khảo sát này.
- License/quốc gia một số repo chỉ xem ở mức kết quả tìm kiếm.
