# Be Heard English — Learning Hub

Monorepo chứa các **ứng dụng web tĩnh độc lập** phục vụ lớp học **Be Heard Speaking** (luyện tiếng Anh Mỹ giao tiếp tự nhiên cho sinh viên & người đi làm Việt Nam).

- **Trang chủ (GitHub Pages):** https://hominhtri135.github.io/BeHeard-English/
- **Grammar Master (Live):** https://hominhtri135.github.io/BeHeard-English/EnglishGrammar/
- **Kho mã nguồn:** https://github.com/hominhtri135/BeHeard-English

---

## Danh Sách Ứng Dụng Con

Mỗi thư mục con viết hoa (`PascalCase`) là một ứng dụng độc lập hoàn toàn (có HTML/CSS/JS/data/scripts/docs riêng) và được đăng ký tại [`projects.json`](./projects.json).

| Ứng dụng | Thư mục | Trình độ | Trạng thái | Mô tả & Quy mô | Link trực tiếp |
| --- | --- | :-: | :-: | --- | --- |
| 🚀 **Grammar Master** | `EnglishGrammar/` | A1–B1 | **Active** | 20 chủ đề ngữ pháp × 4 dạng bài (`mc`, `order`, `fill`, `error`), **20.000 câu** (250/mode) biên soạn thủ công chuẩn Anh–Mỹ (**50%** mục tiêu dài hạn 40.000 câu) | [Mở app](https://hominhtri135.github.io/BeHeard-English/EnglishGrammar/) · [README](./EnglishGrammar/README.md) |
| 🗣️ **Speaking Shadowing** | — | A1–B2 | *Planned* | Luyện nói đuổi, nối âm & ngữ điệu giao tiếp kiểu Mỹ | *Sắp ra mắt* |
| 📚 **Vocabulary Builder** | — | A1–B1 | *Planned* | Học từ vựng & cụm từ (collocations/phrasal verbs) theo ngữ cảnh đời thực | *Sắp ra mắt* |
| 🎧 **Listening Lab** | — | A1–B2 | *Planned* | Nghe hiểu hội thoại tốc độ tự nhiên của người Mỹ | *Sắp ra mắt* |

---

## Cấu Trúc Thư Mục Tổng Quan

```text
BeHeard-English/
├── index.html                  # Portal trang chủ tự khép kín (đọc ./projects.json)
├── projects.json               # Danh bạ đăng ký các dự án con & roadmap
├── start.sh                    # Khởi chạy HTTP server cục bộ (cổng 8080)
├── .nojekyll                   # Tắt Jekyll để phục vụ thẳng trên GitHub Pages
├── .gitignore                  # Quy tắc bỏ qua file tạm, cache, backup, secret
├── README.md                   # Tổng quan repository (file này)
├── AGENTS.md                   # Trung tâm định tuyến luật ngắn gọn cho AI agents
├── docs/                       # Tài liệu quy chuẩn dùng chung toàn hệ sinh thái
│   ├── README.md               # Mục lục toàn bộ docs (root + sub-projects)
│   ├── APP_DEVELOPMENT.md      # Chuẩn code static web, UI/UX, bảo mật, responsive
│   ├── ENGLISH_STANDARDS.md    # Chuẩn tiếng Anh Mỹ giao tiếp, CEFR, QA 2 lớp
│   ├── ADDING_NEW_PROJECT.md   # Hướng dẫn tạo & đăng ký dự án con mới
│   └── GIT_AND_DEPLOY.md       # Quy trình Git, /mnt/DATA fileMode & GitHub Pages
└── EnglishGrammar/             # Dự án con độc lập #1 — Grammar Master (v2)
    ├── AGENTS.md               # Router luật cục bộ cho EnglishGrammar
    ├── README.md               # Hướng dẫn chi tiết Grammar Master
    ├── index.html
    ├── start.sh
    ├── css/
    ├── js/
    ├── data/
    ├── scripts/
    └── docs/
        ├── ARCHITECTURE.md     # Kiến trúc & hợp đồng 6 module JS
        ├── DATA_WORKFLOW.md    # Quy trình sửa/mở rộng 50→500 & thêm thì mới
        └── AUTHORING_GUIDE.md  # Hiến pháp biên soạn 100% thủ công chuẩn Anh–Mỹ
```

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
