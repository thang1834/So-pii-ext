# So-pii-ext VPS — headed Xvfb, không headless, không tự giải captcha

Chạy ngầm trên VPS để máy cá nhân tắt vẫn điểm danh được, nhưng theo cách
đỡ bị đánh dấu nhất: **Chromium headed trên màn hình ảo Xvfb** (không
headless), profile đăng nhập bền, mỗi ngày bấm đúng một lần, kiểm chứng
nút đổi text + số dư tăng, báo Telegram. Gặp captcha/xác minh/B04/B05 thì
**dừng, chụp màn hình báo Telegram, không tự giải, không thử lại**.

## Kiến trúc
- `checkin.mjs` — runner Playwright-core + Chromium hệ thống.
  Exit code: 0 đã nhận, 2 bị chặn (captcha/xác minh/B04/B05),
  3 không nhận diện được, 4 hôm nay đã thử rồi, 99 lỗi.
- `lib/detect.mjs` — nhận diện trạng thái dùng chung logic với extension,
  selector kiểm chứng thật 16/12/2026 (`docs/dom-selectors.md`).
- `Dockerfile` / `docker-compose.yml` — Node 22 + Chromium + Xvfb;
  profile/state/ảnh chụp nằm ở volume `./data` trên VPS, không vào git.
- `systemd/` — timer 08:00 Asia/Ho_Chi_Minh, `Persistent=true` chạy bù
  nếu VPS tắt lúc 08:00, trễ ngẫu nhiên tối đa 2 phút.

## Cài trên VPS
Một lệnh (giữ nguyên `.env`/`data/` cũ nếu chạy lại, token Telegram truyền
qua biến môi trường, không in ra):
```bash
TELEGRAM_BOT_TOKEN=... TELEGRAM_CHAT_ID=... bash install.sh
```
Hoặc làm tay:
git clone https://github.com/thang1834/So-pii-ext.git /opt/so-pii-ext
cd /opt/so-pii-ext/vps
cp .env.example .env   # điền TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
docker compose build
```

## Đăng nhập lần đầu (tay, một lần)
```bash
docker compose --profile login run --rm --service-ports login
# SSH tunnel từ máy cá nhân: ssh -L 6080:127.0.0.1:6080 <vps>
# Mở http://127.0.0.1:6080/vnc.html, đăng nhập Shopee, tự kéo captcha/nhập OTP
# nếu Shopee yêu cầu. Xong xuôi runner tự nhận diện và thoát, profile được giữ.
```
Không mở cổng VNC ra internet công cộng; compose chỉ bind 127.0.0.1.

## Bật lịch hằng ngày
```bash
cp systemd/so-pii-ext.service systemd/so-pii-ext.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now so-pii-ext.timer
systemctl list-timers so-pii-ext.timer
# Chạy thử quan sát (không bấm):
docker compose run --rm checkin --check
# Chạy thật một lượt:
systemctl start so-pii-ext.service
journalctl -u so-pii-ext.service -n 50 --no-pager
```

## Rủi ro còn lại (nói thẳng)
- IP datacenter của VPS dễ bị Shopee đòi xác minh hơn IP nhà; đăng nhập lần
  đầu gần như chắc chắn qua IVS/captcha/OTP như đã gặp 16/12/2026.
- Phiên đăng nhập có thể hết hạn bất kỳ lúc nào; khi đó runner dừng và báo
  Telegram, cần đăng nhập tay lại qua VNC.
- Tự động hoá vẫn có rủi ro B05 theo điều khoản Shopee; giảm thiểu bằng
  một lần bấm/ngày, không retry, không giải captcha, không giả fingerprint.
- Ảnh chụp khi bị chặn có thể chứa thông tin tài khoản: chỉ gửi Telegram
  của chủ tài khoản, thư mục `data/` không commit.

## Test
```bash
node test/detect.test.mjs
```


## Native mode (verified 2026-12-17)
On the Bá Nin VPS, Shopee ignored Playwright clicks and blocked
automation-controlled login, but plain Chromium + a real X11 mouse click
(xdotool) on a manually-logged-in profile claimed successfully
(balance 100 -> 200). `native-checkin.sh` implements this: read-only
pre-check, one X11 click located by `find-button.py` from a screenshot,
then read-only verification. Requires xdotool, imagemagick, python3-PIL.
First login stays manual via VNC in plain Chromium.
