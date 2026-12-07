# Quy Chuẩn Phát Triển Ứng Dụng — BeHeard-English

Tài liệu này quy định các tiêu chuẩn kỹ thuật, giao diện, bảo mật và kiểm thử **dùng chung cho mọi ứng dụng con** trong monorepo `BeHeard-English`.

---

## 1. Kiến Trúc Độc Lập Theo Thư Mục Con

- Mỗi thư mục con viết hoa (`PascalCase`, VD `EnglishGrammar/`, `EnglishVocab/`) là một **ứng dụng web tĩnh tự khép kín (self-contained)**.
- **Không chia sẻ code/CSS/JS ràng buộc chéo** giữa các thư mục con (mỗi app có `index.html`, `css/`, `js/`, `data/`, `scripts/`, `docs/`, `start.sh`, `README.md`, `AGENTS.md` riêng). Nếu xóa hoặc tách riêng 1 thư mục con, các ứng dụng còn lại vẫn chạy bình thường.
- **Root repo luôn tinh gọn:** chỉ chứa `index.html` (portal tự khép kín), `projects.json`, `start.sh`, `.nojekyll`, `.gitignore`, `README.md`, `AGENTS.md` và `docs/`.
- Mỗi ứng dụng con nên có liên kết quay về trang chủ portal (`href="../"`, nhãn `← Trang chủ`).

---

## 2. Đường Dẫn Tương Đối & Tương Thích GitHub Pages

Repo được host dưới **subpath**: `https://hominhtri135.github.io/BeHeard-English/<SubProject>/`.

- **BẮT BUỘC** dùng đường dẫn tương đối (`./css/style.css`, `./js/app.js`, `./data/manifest.json`, `../`).
- **CẤM** dùng đường dẫn bắt đầu bằng dấu `/` (leading slash) như `/data/...`, `/css/...`, `/js/...`, `url(/...)` vì sẽ trỏ sai về gốc domain `hominhtri135.github.io/` và gây lỗi `404`.
- Luôn giữ file rỗng `.nojekyll` ở root repo (và bên trong app con nếu có nhu cầu tách repo độc lập).
- Không dùng build step bắt buộc (Webpack/Vite/bundler) và không phụ thuộc backend.

---

## 3. Công Nghệ Ưu Tiên & Tách Bạch Logic

- **HTML5 semantic:** dùng đúng thẻ `<header>`, `<main>`, `<section>`, `<button type="button">`, `<label>`, thuộc tính `aria-*`, `role="alert"`, `role="status"`.
- **CSS3 responsive chuẩn mobile:**
  - Thiết kế mượt từ desktop xuống **`390×844` mobile portrait** với **`0px` tràn ngang**.
  - Dùng `overflow-x: clip` (tránh làm hỏng `position: sticky`), lưới CSS `minmax(0, 1fr)`, `min-width: 0` cho flex/grid child, và bọc bảng rộng trong container `.table-scroll` (`overflow-x: auto`).
- **ES Modules thuần (`<script type="module" src="./js/app.js">`):**
  - **Tách module logic thuần không phụ thuộc DOM** (lưu trữ, nạp dữ liệu, chọn đề, chấm điểm) để chạy unit test trực tiếp bằng `node` (`node scripts/test_*.mjs`) mà không cần trình duyệt.
  - Inject dependency (như `fetchImpl`, `adapter`, `rng = Math.random`) qua factory function để test xác định (deterministic).

---

## 4. Hệ Nhận Diện Thương Hiệu Be Heard

Tất cả ứng dụng con đồng bộ bảng màu & phong cách trực quan (tham chiếu chuẩn từ `EnglishGrammar/css/style.css`):

| Token CSS | Mã màu | Vai trò |
| --- | --- | --- |
| `--primary` | `#031383` | Deep Royal Navy — màu chủ đạo, tiêu đề, viền nhấn |
| `--primary-light` | `#1a2a9e` | Navy sáng — gradient header, trạng thái hover |
| `--primary-soft` | `#eef2ff` | Nền badge / card được chọn |
| `--accent` | `#FFD700` | Sunny Gold — nút CTA chính (3D bouncy) |
| `--accent-hover` | `#ffc400` | Hover nút CTA |
| `--accent-shadow` | `#b28900` | Đổ bóng cứng 3D phía dưới nút CTA |
| `--bg` | `#f0f7ff` | Nền trang xanh phấn nhẹ (có thể kèm chấm bi tinh tế) |
| `--card` | `#ffffff` | Nền thẻ nội dung |
| `--text-body` | `#1e293b` | Chữ nội dung tương phản cao |
| `--text-light` | `#4b5c7d` | Chữ phụ / metadata |
| `--success` / `--error` / `--warn` | `#16a34a` / `#dc2626` / `#d97706` | Phản hồi đúng / sai / cảnh báo |
| `--tip-border` | `#0284c7` | Nhấn khung *🗣️ Mẹo nói kiểu Mỹ* (`--tip-bg: #f0f9ff`) |

- **Typography:** Font Google `Quicksand` (`500`, `600`, `700`) kèm fallback `system-ui, -apple-system, sans-serif`.
- **Nút 3D bouncy:** Viền/bóng đáy rõ nét, nhấn xuống nhẹ (`translateY`), bo góc thân thiện, vùng chạm đủ lớn trên mobile (`>= 44px`).
- **Độ tương phản:** Đảm bảo dễ đọc cho chữ trên nền vàng/navy/xanh nhạt (tránh chữ trắng trên nền vàng `#FFD700`).

---

## 5. Lazy-Load JSON, Cache-Busting & Xử Lý `file://`

- **Lazy-load:** Khi mở app, **chỉ fetch `./data/manifest.json`** (`{ cache: 'no-cache' }`). Chỉ tải các file dữ liệu con khi người dùng thực sự chọn chủ đề/chế độ, và cache kết quả trong `Map` (trả về bản sao nông để tránh mutate cache).
- **Cache-busting:** Khi fetch file JSON dữ liệu, gắn query string `?v=<version>-<updatedAt>` lấy từ `manifest.json` (VD `./data/topics/present_simple/mc.json?v=2.0.0-2026-12-07`).
- **Xử lý mở nhầm bằng `file://`:**
  - Hiển thị **banner hướng dẫn thân thiện** (dùng 1 đoạn classic `<script>` nhỏ kiểm tra `window.location.protocol === 'file:'` để chạy được ngay cả khi ES module bị trình duyệt chặn), gợi ý `./start.sh`, `python3 -m http.server 8080`, VS Code Live Server hoặc GitHub Pages.
  - **CẤM tạo `offline-bundle.js`** hoặc nhúng toàn bộ kho câu hỏi JSON khổng lồ vào HTML/JS.

---

## 6. Bảo Mật & Vệ Sinh DOM

1. **Thoát chuỗi 100%:** Luôn dùng `escapeHtml()` (`&`, `<`, `>`, `"`, `'`) hoặc `textContent` trước khi chèn bất kỳ dữ liệu JSON / input người dùng nào vào DOM. Không bao giờ nội suy dữ liệu thô chưa escape vào `innerHTML`.
2. **Không inline `on*=`:** Tuyệt đối không dùng `onclick=`, `onchange=`, `onsubmit=`, `oninput=` trong HTML.
3. **Event delegation:** Gắn listener tập trung theo thuộc tính `data-action="..."` (kèm `data-*` đã escape).
4. **Dọn & batch DOM sạch sẽ:** Xóa container bằng `container.textContent = ''` trước khi render lại; dùng `DocumentFragment` khi chèn nhiều phần tử.
5. **Không `location.reload()`:** Chuyển màn hình, làm lại bài sai, tạo đề mới bằng cập nhật state trong bộ nhớ.
6. **Chống `NaN%` / chia cho 0:** Mọi phép tính phần trăm phải chặn mẫu số 0 (`total === 0 ? 0 : Math.round((correct / total) * 100)`).

---

## 7. Quy Ước `localStorage` & Sao Lưu JSON

- **Namespace bắt buộc:** `beheard_<project>_v<N>_<key>`
  - Ví dụ ở `EnglishGrammar`: `beheard_grammar_v2_settings`, `beheard_grammar_v2_progress`, `beheard_grammar_v2_history`.
- **Phòng thủ lỗi:** Bọc mọi lệnh `getItem` / `setItem` / `removeItem` / `JSON.parse` trong `try/catch`; có `in-memory fallback` khi chạy trong Node.js, chế độ ẩn danh bị chặn storage hoặc tràn quota.
- **Sanitize & giới hạn:** Làm sạch kiểu dữ liệu, clamp số trong ngưỡng hợp lệ khi đọc từ storage, và giới hạn số bản ghi lịch sử (VD `MAX_HISTORY = 50`).
- **Export / Import Backup JSON:** Cho phép xuất file JSON có `version` + `exportedAt`; khi import phải **validate cấu trúc chặt chẽ trước khi ghi đè** — từ chối file hỏng mà không làm mất dữ liệu hiện tại.

---

## 8. Quy Tắc Âm Thanh & Media

- **Không tự ý thêm** Web Speech API (`speechSynthesis`), `new Audio()`, hoặc file âm thanh khi dự án con chưa yêu cầu rõ ràng.
- Khi dự án con trong tương lai (như *Listening Lab* / *Speaking Shadowing*) cần audio, quy chuẩn media phải được khai báo riêng trong `<SubProject>/docs/ARCHITECTURE.md`.

---

## 9. Checklist Kiểm Thử Trước Khi Bàn Giao

1. **Static checks:**
   - `node --check js/*.js` cho toàn bộ ES module.
   - `bash -n start.sh` (nếu có).
   - Xác nhận `0` đường dẫn leading `/`, `0` thuộc tính inline `on*=`, `0` `location.reload()`, `0` file `.bak` / `offline-bundle*.js`, `0` `speechSynthesis` / `new Audio` (nếu app không dùng audio).
2. **Dữ liệu & manifest:** Chạy validator `--strict` và script build manifest của dự án con (nếu có).
3. **Node unit tests:** Chạy bộ test logic thuần (`node scripts/test_*.mjs`).
4. **Playwright E2E dưới subpath thực tế:**
   - Phục vụ từ root repo để giả lập đúng subpath `/BeHeard-English/<SubProject>/` (hoặc `/<SubProject>/`).
   - Kiểm tra `0` lỗi console, `0` uncaught page error, `0` HTTP 404/500 cục bộ.
   - Kiểm tra lazy-load (mở trang chỉ tải `manifest.json`, không tải sẵn toàn bộ gói dữ liệu).
   - Kiểm tra desktop và **mobile `390×844`**: `document.documentElement.scrollWidth <= window.innerWidth` (`0px` tràn ngang) trên mọi màn hình & modal.
   - Dọn sạch server tạm sau khi test.
