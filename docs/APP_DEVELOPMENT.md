# Quy Chuẩn Phát Triển Ứng Dụng — BeHeard-English

Tài liệu này quy định các tiêu chuẩn kỹ thuật, giao diện, bảo mật và kiểm thử **dùng chung cho mọi ứng dụng con** trong monorepo `BeHeard-English`.

---

## 1. Kiến Trúc Độc Lập Theo Thư Mục Con

- Mỗi thư mục con viết hoa (`PascalCase`, VD `EnglishGrammar/`, `VocabularyBuilder/`) là một **ứng dụng web tĩnh tự khép kín (self-contained)**.
- **Không chia sẻ code/CSS/JS ràng buộc chéo** giữa các thư mục con (mỗi app có `index.html`, `assets/`, `site.webmanifest`, `css/`, `js/`, `data/`, `scripts/`, `docs/`, `README.md`, `AGENTS.md` riêng). Nếu xóa hoặc tách riêng 1 thư mục con, các ứng dụng còn lại vẫn chạy bình thường.
- **Root repo luôn tinh gọn:** chỉ chứa `index.html` (portal tự khép kín), `projects.json`, `favicon.ico`, `assets/`, `site.webmanifest`, `start.sh`, `.nojekyll`, `.gitignore`, `README.md`, `AGENTS.md` và `docs/`.
- **Dùng chung root `.nojekyll` & `./start.sh`:** Trong monorepo, không nhân bản `.nojekyll` hay `start.sh` vào từng app con; chỉ bổ sung 2 file đó nếu cần tách app con thành repository độc lập.
- **Thư mục `data/` thuần runtime:** Chỉ chứa các file JSON trình duyệt thực sự `fetch()` khi chạy (VD `manifest.json` và `topics/`); quy tắc kiểm chuẩn schema nằm trực tiếp trong `scripts/validate_db.py`.
- **Dự án độc lập chính `EnglishGrammar/`:** Hướng tới repository độc lập `https://github.com/BeHeard-English/EnglishGrammar` (canonical `https://beheard-english.github.io/EnglishGrammar/`), mang sẵn **`.nojekyll`**, **`.gitignore`** và **[`docs/DEVELOPMENT.md`](../EnglishGrammar/docs/DEVELOPMENT.md)** riêng để có thể sao chép/deploy độc lập mà không cần nút `← Trang chủ`, `href="../"` hay liên kết parent-hub. Các ứng dụng con khác trong monorepo chỉ thêm liên kết `href="../"` khi được thiết kế đi kèm portal.

---

## 2. Đường Dẫn Tương Đối & Tương Thích GitHub Pages

Repo được host dưới **subpath**: `https://hominhtri135.github.io/BeHeard-English/<SubProject>/`.

- **BẮT BUỘC** dùng đường dẫn tương đối (`./css/style.css`, `./js/app.js`, `./data/manifest.json`, `../`).
- **CẤM** dùng đường dẫn bắt đầu bằng dấu `/` (leading slash) như `/data/...`, `/css/...`, `/js/...`, `url(/...)` vì sẽ trỏ sai về gốc domain `hominhtri135.github.io/` và gây lỗi `404`.
- Giữ file rỗng `.nojekyll` ở **root repo** (đủ tắt Jekyll cho toàn bộ monorepo trên GitHub Pages; chỉ thêm vào app con khi tách thành repo riêng).
- Không dùng build step bắt buộc (Webpack/Vite/bundler) và không phụ thuộc backend.

---

## 3. Công Nghệ Ưu Tiên & Tách Bạch Logic

- **HTML5 semantic & Accessibility (ARIA / Form):**
  - Dùng đúng thẻ `<header>`, `<main>`, `<section>`, `<button type="button">`, `<label>`, thuộc tính `aria-*`, `role="alert"`, `role="status"`.
  - **Không dùng ARIA bị cấm:** cấm gắn `aria-label` / `aria-labelledby` lên phần tử generic (`<span>`, `<div>`) không có `role` ngữ nghĩa phù hợp.
  - **Form controls hợp lệ:** mọi `<input>`, `<select>`, `<textarea>` phải có cặp `id` và `name` duy nhất (kèm `<label for="...">` hoặc tên truy cập rõ ràng).
- **CSS3 responsive chuẩn mobile:**
  - Thiết kế mượt từ desktop xuống **`390×844` mobile portrait** với **`0px` tràn ngang**; khai báo `viewport-fit=cover` trong `<meta name="viewport">` và tôn trọng vùng an toàn tai thỏ/thanh điều hướng bằng `env(safe-area-inset-*)`.
  - Vùng chạm (touch target) cho nút/chip/tab/control tương tác **`>= 44px`** trên mobile; chống iOS Safari tự phóng to (auto-zoom) bằng **`font-size >= 16px`** trên mọi `input` / `select` / `textarea`.
  - Dùng `overflow-x: clip` (tránh làm hỏng `position: sticky`), lưới CSS `minmax(0, 1fr)`, `min-width: 0` cho flex/grid child, và bọc bảng rộng trong container `.table-scroll` (`overflow-x: auto`).
- **ES Modules thuần (`<script type="module" src="./js/app.js">`):**
  - **Tách module logic thuần không phụ thuộc DOM** (lưu trữ, nạp dữ liệu, chọn đề, chấm điểm) để chạy unit test trực tiếp bằng `node` (`node scripts/test_*.mjs`) mà không cần trình duyệt.
  - Inject dependency (như `fetchImpl`, `adapter`, `rng = Math.random`) qua factory function để test xác định (deterministic).

---

## 4. Hệ Nhận Diện Thương Hiệu & Chuẩn UI/UX Be Heard

Tất cả ứng dụng con đồng bộ bảng màu & phong cách trực quan (tham chiếu chuẩn từ `EnglishGrammar/css/style.css`):

| Token CSS (Light) | Mã màu | Vai trò |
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
| `--tip-border` | `#0284c7` | Nhấn khung *Mẹo nói kiểu Mỹ* (`--tip-bg: #f0f9ff`) |

- **Typography:** Font Google `Quicksand` (`500`, `600`, `700`) kèm fallback `system-ui, -apple-system, sans-serif`.
- **Nút 3D bouncy:** Viền/bóng đáy rõ nét, nhấn xuống nhẹ (`translateY`), bo góc thân thiện, vùng chạm đủ lớn trên mobile (`>= 44px`).
- **Độ tương phản:** Đảm bảo dễ đọc ở **cả Light và Dark mode** (tránh chữ trắng trên nền vàng `#FFD700`).

### 4.1. Biểu tượng: Self-Contained Inline Lucide SVG
- Sử dụng **Lucide SVG inline tự khép kín** (VD `EnglishGrammar/js/icons.js` hoặc registry `LUCIDE_ICONS` / `renderIcon()` nội tuyến trong root `index.html`).
- **Không phụ thuộc CDN icon ngoài** (không tải FontAwesome/Lucide script từ CDN) để đảm bảo tốc độ, độ tin cậy và tương thích offline/GitHub Pages.
- **Tránh lạm dụng emoji** trên giao diện người học (nút, thẻ chủ đề, tab, badge, tiêu đề, cảnh báo); đặt `aria-hidden="true"` cho icon trang trí và `role="img" aria-label="..."` khi icon mang nghĩa độc lập.
- Trong `projects.json`, dùng **icon key Lucide** (`"book-open"`, `"mic"`, `"layers"`, `"headphones"`, `"graduation-cap"`) thay cho ký tự emoji.

### 4.2. Chế Độ Sáng / Tối (Light / Dark Mode)
- Mặc định tôn trọng tùy chọn hệ điều hành (`window.matchMedia('(prefers-color-scheme: dark)')`) khi người học chưa chọn thủ công.
- Lưu lựa chọn vào `localStorage` theo đúng namespace riêng:
  - Portal trang chủ: `beheard_hub_v1_theme`
  - Grammar Master: `beheard_grammar_v2_theme`
  - Ứng dụng con mới: `beheard_<project>_v<N>_theme`
- Gắn thuộc tính `data-theme="light" | "dark"` lên `document.documentElement` (`<html>`) bằng **một đoạn anti-flash inline `<script>` đặt ngay trong `<head>`** (chạy đồng bộ trước khi paint CSS để không bị chớp trắng khi mở ở Dark mode), đồng thời cập nhật `<meta name="theme-color">` tương ứng.
- Nút chuyển đổi theme dạng **chỉ biểu tượng (icon-only)** với `aria-label`, `aria-pressed` rõ ràng và cặp SVG `sun` / `moon`.
- Khi đổi theme, ưu tiên hiệu ứng lan tròn mượt `document.startViewTransition()` (animate `clip-path: circle(...)` thích ứng `320–440ms` từ tâm nút trên `::view-transition-new(root)` có `will-change: clip-path`; nút/KPI header tĩnh dùng **kính mờ tiền kết hợp `0` `backdrop-filter`** để chống tụt blur khi WebKit chụp snapshot & bỏ GPU blur mỗi khung trên Android; `html.is-vt-theme` đóng băng transition DOM và chỉ tạm tắt `backdrop-filter` trên lớp phủ cuộn/toàn màn hình `.sticky-launch-bar`, `.sticky-hud`, `.focus-pager`, `.modal-backdrop`, `.pause-overlay` kèm `--hud-bg` `0.985`; trì hoãn ghi `localStorage` khỏi callback chụp kèm flush `pagehide`), fallback thuần GPU `.theme-fade-veil` (`opacity` `200ms`) cho trình duyệt chưa hỗ trợ hoặc thiết bị tiết kiệm năng lượng (`saveData`, RAM `<= 2 GB`, CPU `<= 2`), và tôn trọng `prefers-reduced-motion: reduce`. **Cấm `transition: all` (`0` lần xuất hiện)** — chỉ transition các thuộc tính tường minh (`transform`, `opacity`, `background-color`, `color`, `border-color`, `box-shadow`).

### 4.3. Câu Chữ Thân Thiện Người Học (Learner-Friendly Copy)
- **Không hiển thị chỉ số mục tiêu/phase biên soạn nội bộ** trên UI học viên (đã bỏ `phase1Target`/`longTermTarget` khỏi `projects.json` `fallbackStats`, chỉ còn `{ totalQuestions, topics, modes }`).
- **Không dùng thuật ngữ kỹ thuật lập trình** trên giao diện học viên — tránh các cụm như `./start.sh`, `Unseen-First`, `localStorage`, `Export/Import JSON`, `cục bộ trên trình duyệt`, `schema`, `manifest`, v.v. Thay bằng cách diễn đạt tự nhiên (VD: *"Ưu tiên câu mới chưa làm"*, *"Sao lưu / Khôi phục tiến độ"*, *"Lưu tự động trên thiết bị này"*).
- Mọi lệnh terminal / hướng dẫn kỹ thuật giữ gọn trong `README.md` và `docs/`.

### 4.4. Bộ Asset Logo, Favicon (PA 3), PWA & Open Graph Tự Khép Kín
- Portal root và **mỗi ứng dụng con** duy trì bộ asset vật lý độc lập, tự khép kín (không dùng `data:` URI chắp vá hoặc link chéo giữa các app), đồng thời **tách biệt logo đầy đủ trong ứng dụng khỏi favicon tab trình duyệt tối giản**:
  - **Logo đầy đủ trong app (`./assets/logo.svg`):** Giữ trọn nhận diện `Be Heard` để hiển thị trên header/emblem trong giao diện.
  - **Favicon tab trình duyệt tối giản (thuần vector `BH` monogram):** `assets/favicon.svg`, `favicon.ico` (root đặt ở `./favicon.ico`; app con đặt ở `./assets/favicon.ico`), `assets/favicon-16x16.png` và `assets/favicon-32x32.png` vẽ chữ `BH` trắng thuần `<path>` (không dùng `<text>`) trên nền bo góc gradient `#031383 → #162aa6`, viền trong mảnh `#5b7ef0` tách tab tối và dải nhấn đáy phân biệt tab (portal dùng xanh da trời `#558be5`; app con như `EnglishGrammar` dùng vàng `#FFD700`), sắc nét ở `16×16` / `32×32`.
  - **PWA & Social preview:** `assets/apple-touch-icon.png` (`180`), `assets/icon-192.png`, `assets/icon-512.png`, `assets/og-cover.png` (`1200×630`) và `site.webmanifest` (riêng `EnglishGrammar/` bổ sung `assets/icon-maskable-{192,512}.png` chuẩn safe-zone tròn `80%` và `sw.js` app-shell nhẹ Network-First, không pre-cache `data/topics/**`).
- Mọi tham chiếu trong `index.html` và `site.webmanifest` **bắt buộc dùng đường dẫn tương đối `./`** (cấm leading `/`), **ngoại trừ** thẻ social preview `og:url`, `og:image` và `twitter:image` dùng URL **HTTPS tuyệt đối** theo domain canonical của từng trang (`https://beheard-english.github.io/...` hoặc subpath GitHub Pages preview tương ứng).

---

## 5. Lazy-Load JSON, Cache-Busting & Xử Lý `file://`

- **Lazy-load:** Khi mở app, **chỉ fetch `./data/manifest.json`** (`{ cache: 'no-cache' }`). Chỉ tải các file dữ liệu con khi người dùng thực sự chọn chủ đề/chế độ, và cache kết quả trong `Map` (trả về bản sao nông để tránh mutate cache).
- **Cache-busting:** Khi fetch file JSON dữ liệu, gắn query string `?v=<version>-<updatedAt>` lấy từ `manifest.json` (VD `./data/topics/present_simple/mc.json?v=3.1.0-2026-12-08`).
- **Xử lý mở nhầm bằng `file://`:**
  - Hiển thị **banner hướng dẫn thân thiện, dễ hiểu cho người học** (dùng 1 đoạn classic `<script>` nhỏ kiểm tra `window.location.protocol === 'file:'` để chạy được ngay cả khi ES module bị trình duyệt chặn), tránh nhồi nhét lệnh terminal khó hiểu trên màn hình học viên; hướng dẫn dev chạy `./start.sh` / `python3 -m http.server` đặt trong `README.md`.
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

## 7. Quy Ước `localStorage` & Sao Lưu Tiến Độ

- **Namespace bắt buộc:** `beheard_<project>_v<N>_<key>`
  - Portal root: `beheard_hub_v1_theme`.
  - `EnglishGrammar`: `beheard_grammar_v2_settings`, `beheard_grammar_v2_progress`, `beheard_grammar_v2_history`, `beheard_grammar_v2_theme`.
- **Phòng thủ lỗi:** Bọc mọi lệnh `getItem` / `setItem` / `removeItem` / `JSON.parse` trong `try/catch`; có `in-memory fallback` khi chạy trong Node.js, chế độ ẩn danh bị chặn storage hoặc tràn quota.
- **Sanitize & giới hạn:** Làm sạch kiểu dữ liệu, clamp số trong ngưỡng hợp lệ khi đọc từ storage, và giới hạn số bản ghi lịch sử (VD `MAX_HISTORY = 50`).
- **Sao lưu / Khôi phục tệp JSON:** Cho phép xuất file JSON có `version` + `exportedAt`; khi nhập phải **validate cấu trúc chặt chẽ trước khi ghi đè** — từ chối file hỏng mà không làm mất dữ liệu hiện tại.

---

## 8. Quy Tắc Âm Thanh & Media

- **Không tự ý thêm** Web Speech API (`speechSynthesis`), `new Audio()`, hoặc file âm thanh khi dự án con chưa yêu cầu rõ ràng.
- Khi dự án con trong tương lai (như *Listening Lab* / *Speaking Shadowing*) cần audio, quy chuẩn media phải được khai báo riêng trong `<SubProject>/docs/ARCHITECTURE.md`.

---

## 9. Checklist Kiểm Thử Trước Khi Bàn Giao

1. **Static checks:**
   - `node --check js/*.js` cho toàn bộ ES module.
   - `bash -n start.sh` (ở root repo).
   - Xác nhận `0` đường dẫn leading `/`, `0` thuộc tính inline `on*=`, `0` `location.reload()`, `0` file `.bak` / `offline-bundle*.js`, `0` `speechSynthesis` / `new Audio` (nếu app không dùng audio), không lọt thuật ngữ dev lên UI người học.
2. **Dữ liệu & manifest:** Chạy validator `--strict` (với `PYTHONDONTWRITEBYTECODE=1`) và script build manifest của dự án con (nếu có).
3. **Node unit tests:** Chạy bộ test logic thuần (`node scripts/test_*.mjs`).
4. **E2E & Lighthouse qua MCP `chrome-devtools` (hoặc Playwright) dưới subpath thực tế:**
   - Phục vụ từ root repo để giả lập đúng subpath `/BeHeard-English/<SubProject>/` (hoặc `/<SubProject>/`).
   - Kiểm tra `0` lỗi console, `0` uncaught page error, `0` HTTP 404/500 cục bộ (bao gồm đầy đủ `favicon.ico`, `assets/*`, `site.webmanifest`).
   - Kiểm tra lazy-load (mở trang chỉ tải `manifest.json`, không tải sẵn toàn bộ gói dữ liệu).
   - Kiểm tra cả **Light & Dark mode**, desktop và **mobile `390×844`**: `document.documentElement.scrollWidth <= window.innerWidth` (`0px` tràn ngang) trên mọi màn hình & modal, touch target `>= 44px`, input/select `font-size >= 16px`, `0` lỗi ARIA bị cấm, `id` + `name` form controls duy nhất.
   - Chạy **Lighthouse audit** (Performance / Accessibility / Best Practices / SEO, chú ý CLS gần `0`) bằng MCP `chrome-devtools`.
   - Dọn sạch server tạm sau khi test.
