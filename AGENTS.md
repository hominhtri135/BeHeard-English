# AGENTS.md — BeHeard-English (Root Router)

> **Sứ mệnh:** `BeHeard-English` là monorepo chứa các **ứng dụng web tĩnh độc lập** cho lớp học Speaking **Be Heard English**.
> Host trực tiếp trên GitHub Pages: `https://hominhtri135.github.io/BeHeard-English/`.

> **Nguyên tắc đọc tài liệu:** File này là **trung tâm định tuyến siêu gọn**. Đừng đoán luật — chỉ mở **đúng file Markdown** tương ứng với tác vụ của bạn trong bảng bên dưới.

## 6 Luật Bất Biến (Non-negotiables)

1. **Độc lập tuyệt đối theo thư mục con:** Mỗi thư mục viết hoa (VD `EnglishGrammar/`) là 1 dự án độc lập — không chia sẻ code/CSS/JS ràng buộc chéo giữa các dự án con; chỉ dùng đường dẫn tương đối (`./`, `../`), cấm leading `/`.
2. **CẤM sinh dữ liệu tiếng Anh bằng script/template ghép từ:** 100% nội dung học tập phải biên soạn tay chuẩn giáo viên tiếng Anh người Mỹ; script chỉ dùng để kiểm định kỹ thuật & build manifest.
3. **Thuần static web cho GitHub Pages:** Không backend, không build step bắt buộc, không tạo `offline-bundle.js`, không lưu hay làm lộ secret.
4. **An toàn DOM & Responsive chuẩn mobile:** Không dùng inline `on*=` trong HTML, luôn thoát chuỗi (`escapeHtml` / `textContent`), đảm bảo `0px` tràn ngang trên mobile `390×844`.
5. **Namespace `localStorage` riêng biệt:** Mỗi dự án con dùng prefix riêng dạng `beheard_<project>_v<N>_<key>` (VD `beheard_grammar_v2_*`).
6. **Đọc luật cục bộ & kiểm thử trước khi commit:** Luôn đọc `<SubProject>/AGENTS.md` **trước khi** sửa bất kỳ file nào trong dự án con, và chạy đủ bộ kiểm thử của dự án đó trước khi bàn giao.

## Bảng Định Tuyến Đọc Tài Liệu (Read On Demand)

| Khi bạn cần... | Đọc đúng file này |
| --- | --- |
| Quy tắc code app, UI/UX, thương hiệu, bảo mật, responsive, GitHub Pages | [`docs/APP_DEVELOPMENT.md`](./docs/APP_DEVELOPMENT.md) |
| Quy tắc biên soạn tiếng Anh Mỹ, CEFR `A1–B1`, quy trình QA 2 lớp | [`docs/ENGLISH_STANDARDS.md`](./docs/ENGLISH_STANDARDS.md) |
| Tạo một dự án con độc lập mới & đăng ký vào `projects.json` | [`docs/ADDING_NEW_PROJECT.md`](./docs/ADDING_NEW_PROJECT.md) |
| Quy trình Git, commit, `/mnt/DATA` `fileMode`, deploy GitHub Pages | [`docs/GIT_AND_DEPLOY.md`](./docs/GIT_AND_DEPLOY.md) |
| Mục lục toàn bộ hệ thống tài liệu (root + sub-projects) | [`docs/README.md`](./docs/README.md) |
| Làm việc trên dự án **EnglishGrammar** (`Grammar Master`) | [`EnglishGrammar/AGENTS.md`](./EnglishGrammar/AGENTS.md) |

## Danh Mục Dự Án Con

| Thư mục | Tên ứng dụng | Trạng thái | Quy mô hiện tại | Router cục bộ |
| --- | --- | --- | --- | --- |
| `EnglishGrammar/` | Grammar Master (`v3.4.0`, `A1–B1`) | Active | `40.000` câu (20 chủ đề: 12 thì + 8 trọng tâm × 4 dạng × 500 — 100%) | [`EnglishGrammar/AGENTS.md`](./EnglishGrammar/AGENTS.md) |

## Quy Ước Chung Nhanh

- **Portal trang chủ:** Root chỉ giữ `index.html` (tự khép kín, inline Lucide SVG, Light/Dark mode), `projects.json`, `favicon.ico`, `assets/`, `site.webmanifest`, `start.sh`, `.nojekyll`, `.gitignore`, `README.md`, `AGENTS.md` và `docs/`.
- **Dùng chung root `.nojekyll` & `./start.sh`:** App con thông thường không cần nhân bản 2 file này khi ở trong monorepo; riêng **`EnglishGrammar/`** đã đính kèm `.nojekyll` và `.gitignore` riêng để sao chép/tách repo độc lập tức thì.
- **Chạy local nhanh:** `./start.sh` → `http://localhost:8080/` (và `http://localhost:8080/EnglishGrammar/`).
- **UI thân thiện người học:** Dùng inline Lucide SVG (hạn chế emoji), hỗ trợ Light/Dark mode (`prefers-color-scheme` + anti-flash `<script>`), không lộ chỉ số phase nội bộ hay thuật ngữ dev trên UI học viên.
- **Tránh mở `file://`:** Trình duyệt chặn `fetch()` JSON và ES Modules trên `file://`; luôn test qua HTTP server cục bộ.
- **Mount `/mnt/DATA` (Linux):** Đảm bảo `git config core.fileMode false` trước khi kiểm tra diff/commit.
