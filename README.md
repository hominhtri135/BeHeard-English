# Be Heard English — Learning Hub

Monorepo chứa các **ứng dụng web tĩnh độc lập** phục vụ học viên **Be Heard English** (tự học và luyện tập tiếng Anh Mỹ chuẩn mực, tự nhiên cho sinh viên & người đi làm Việt Nam). Hỗ trợ giao diện **Light / Dark mode** (tự nhận diện `prefers-color-scheme`), bộ biểu tượng **inline Lucide SVG** tự khép kín và logo `Be Heard` đồng bộ.

- **Trang chủ (GitHub Pages):** https://beheard-english.github.io/
- **Grammar Master (Live):** https://beheard-english.github.io/EnglishGrammar/
- **Kho mã nguồn:** https://github.com/hominhtri135/BeHeard-English

---

## Danh Sách Ứng Dụng Con

Mỗi thư mục con viết hoa (`PascalCase`) là một ứng dụng độc lập hoàn toàn (có HTML/CSS/JS/data/scripts/docs riêng) và được đăng ký tại [`projects.json`](./projects.json).

| Ứng dụng | Thư mục | Trình độ | Trạng thái | Mô tả & Quy mô | Link trực tiếp |
| --- | --- | :-: | :-: | --- | --- |
| **Grammar Master** | `EnglishGrammar/` | A1–B1 | **Active** (`v3.2.0`) | **40.000 câu (100%)** = 20 chủ đề (đủ 12 thì chuẩn + 8 chủ đề ngữ pháp trọng tâm) × 4 dạng bài (`mc`, `order`, `fill`, `error`) × 500 câu · `280 curated + 39.720 authored` · `14.907 altAnswers` (~`38M`) | [Mở app](https://beheard-english.github.io/EnglishGrammar/) · [README](./EnglishGrammar/README.md) |
| **Speaking Shadowing** | — | A1–B2 | *Planned* | Luyện nhịp điệu, trọng âm và nối âm qua mẫu câu giao tiếp đời sống tự nhiên chuẩn Anh–Mỹ | *Sắp ra mắt* |
| **Vocabulary Builder** | — | A1–B1 | *Planned* | Hệ thống từ vựng, cụm động từ và cách kết hợp từ theo ngữ cảnh đời thực | *Sắp ra mắt* |
| **Listening Lab** | — | A1–B2 | *Planned* | Bài tập nghe hiểu hội thoại ngắn tốc độ tự nhiên của người Mỹ | *Sắp ra mắt* |

---

## Cấu Trúc Thư Mục Tổng Quan

```text
BeHeard-English/
├── index.html                  # Portal trang chủ tự khép kín (đọc ./projects.json, Lucide SVG, Light/Dark)
├── projects.json               # Danh bạ đăng ký các dự án con & roadmap
├── start.sh                    # HTTP server cục bộ dùng chung (cổng 8080, phục vụ / và /<SubProject>/)
├── .nojekyll                   # Tắt Jekyll cho toàn bộ monorepo trên GitHub Pages
├── .gitignore                  # Quy tắc bỏ qua file tạm, cache, backup, secret
├── README.md                   # Tổng quan repository (file này)
├── AGENTS.md                   # Trung tâm định tuyến luật ngắn gọn cho AI agents
├── docs/                       # Tài liệu quy chuẩn dùng chung toàn hệ sinh thái
│   ├── README.md               # Mục lục toàn bộ docs (root + sub-projects)
│   ├── APP_DEVELOPMENT.md      # Chuẩn static web, Lucide SVG, Light/Dark mode, bảo mật, responsive
│   ├── ENGLISH_STANDARDS.md    # Chuẩn tiếng Anh Mỹ giao tiếp, CEFR, QA 2 lớp
│   ├── ADDING_NEW_PROJECT.md   # Hướng dẫn tạo & đăng ký dự án con mới
│   └── GIT_AND_DEPLOY.md       # Quy trình Git, /mnt/DATA fileMode & GitHub Pages
└── EnglishGrammar/             # Dự án con độc lập #1 — Grammar Master (40.000 câu, v3.2.0)
    ├── AGENTS.md               # Router luật cục bộ cho EnglishGrammar
    ├── README.md               # Hướng dẫn chi tiết Grammar Master
    ├── index.html              # Điểm vào chính (anti-flash theme script + ES module)
    ├── css/                    # Giao diện responsive + Light/Dark tokens
    ├── js/                     # 7 ES modules thuần (gồm icons.js inline Lucide SVG)
    ├── data/                   # Thuần runtime: manifest.json + topics/ (80 file, ~38M)
    ├── scripts/                # validate_db.py (gộp sẵn Schema v2), build_manifest.py, test_engine.mjs
    └── docs/
        ├── ARCHITECTURE.md     # Kiến trúc & hợp đồng 7 module JS
        ├── DATA_WORKFLOW.md    # Hiện trạng 40.000 câu (100%), bảo trì & CLI scripts
        └── AUTHORING_GUIDE.md  # Hiến pháp biên soạn 100% thủ công chuẩn Anh–Mỹ
```

*(Các app con dùng chung `.nojekyll` và `./start.sh` ở root; chỉ bổ sung 2 file riêng khi cần tách 1 app con thành repository độc lập.)*

---

## Chạy Local Nhanh

> **Lưu ý:** Không mở trực tiếp `index.html` qua giao thức `file://` vì trình duyệt chặn `fetch()` JSON và ES Modules.

```bash
./start.sh
```

Sau khi khởi động, truy cập:
- **Trang chủ portal:** http://localhost:8080/
- **Grammar Master:** http://localhost:8080/EnglishGrammar/

*(Đổi cổng bằng `PORT=9000 ./start.sh`, hoặc chạy trực tiếp `python3 -m http.server 8080 --bind 127.0.0.1`.)*

---

## Tài Liệu & Quy Chuẩn (Cho Người Phát Triển & AI Agents)

- **Bắt đầu nhanh cho Agent:** [`AGENTS.md`](./AGENTS.md)
- **Mục lục toàn bộ tài liệu:** [`docs/README.md`](./docs/README.md)
- **Chuẩn phát triển ứng dụng:** [`docs/APP_DEVELOPMENT.md`](./docs/APP_DEVELOPMENT.md)
- **Chuẩn tiếng Anh Mỹ & QA 2 lớp:** [`docs/ENGLISH_STANDARDS.md`](./docs/ENGLISH_STANDARDS.md)
- **Thêm dự án con mới:** [`docs/ADDING_NEW_PROJECT.md`](./docs/ADDING_NEW_PROJECT.md)
- **Git & Deploy GitHub Pages:** [`docs/GIT_AND_DEPLOY.md`](./docs/GIT_AND_DEPLOY.md)
