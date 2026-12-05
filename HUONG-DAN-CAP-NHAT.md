# Tự động tải lại mọi thiết bị sau khi deploy

App là một trang tĩnh (Vite + `vite-plugin-singlefile`) nên **không có server** để "đá" lệnh
reload tới điện thoại của học sinh. Cách làm dưới đây dùng một file tĩnh công khai làm
"kênh liên lạc": `public/reload.json`.

## Cơ chế

- Mỗi tab đang mở app tải `./reload.json?t=…` **60 giây/lần** (và mỗi lần quay lại tab).
- File chỉ chứa `{ "version": "<mốc thời gian>" }`.
- Thiết bị ghi nhớ mốc nó đã thấy (`localStorage`). Nếu mốc trên file **mới hơn** → `window.location.reload()` **đúng một lần**.
- Nếu cần phá cache trình duyệt, app thêm `?v=<timestamp>` trước khi tải lại.
- Ngoài ra còn 2 kênh nội bộ cùng máy: `storage` event và `BroadcastChannel` – các tab
  trong cùng trình duyệt đồng bộ ngay lập tức.

## Cách 1 (khuyến nghị): trang quản trị, làm trên điện thoại

1. Vào `https://<tên-miền-pages>/?reload=all` (link "quản trị" ở footer cũng dẫn tới đây).
2. Dán **GitHub fine-grained token** có quyền `Contents: Read and write` cho repo này
   (GitHub → Settings → Developer settings → Fine-grained tokens). Token chỉ nằm trong
   `localStorage` của chính máy bạn.
3. Bấm **Phát lệnh tải lại** → trang ghi `public/reload.json` qua GitHub Contents API.
   Hành động này tạo commit trên `main`, nên Pages cũng tự deploy lại.

Trong app cũng có nút **“Tải lại tất cả”** cạnh “Cập nhật” (dùng chung token đã dán ở bước 2).

## Cách 2: sửa tay

```bash
# đổi version thành mốc thời gian hiện tại (ISO, không dấu chấm giây)
printf '{\n  "version": "%s"\n}\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > public/reload.json
git commit -am "chore(reload): yêu cầu tải lại thiết bị" && git push
```

## Cách 3: tăng `APP_VERSION`

Sửa `src/version.ts`, mỗi bản build mới sẽ có `APP_VERSION` khác. App bỏ qua reload khi
mốc trên file trùng `APP_VERSION` của bundle, nên đổi số này cũng khiến thiết bị thấy
"có bản mới". (Cách 1 và 2 chủ động hơn, không cần chờ deploy.)

## Giới hạn cần biết

- **Thiết bị đang mở bản build cũ (trước khi có code này) không tự reload được**, vì
  bundle cũ không hề biết kiểm tra `reload.json`. Chỉ cần bảo mọi người tải lại một lần;
  từ bản này trở đi là tự động.
- GitHub Pages cache `index.html` vài phút. Sau khi phát lệnh, máy nào nhận lệnh nhưng
  vẫn thấy bản cũ thì bấm **“Cập nhật ngay”** (có phá cache bằng `?v=`).
- Không dùng token có quyền rộng hơn `Contents` của repo này; đừng commit token vào code.
