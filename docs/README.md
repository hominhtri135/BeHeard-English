# Mục Lục Tài Liệu — BeHeard-English

Hệ thống tài liệu được thiết kế theo mô hình **tách lớp & đọc theo nhu cầu (Modular On-Demand Docs)**:
- Các file `AGENTS.md` luôn giữ **siêu gọn** để làm bảng định tuyến.
- Toàn bộ quy chuẩn chi tiết nằm ở các file chuyên đề trong `docs/` (dùng chung) và `<SubProject>/docs/` (riêng từng dự án con).

---

## 1. Tài Liệu Cấp Root (Dùng Chung Toàn Monorepo)

| File | Mục đích | Khi nào cần đọc |
| --- | --- | --- |
| [`../AGENTS.md`](../AGENTS.md) | Router luật cốt lõi (`<= 85` dòng) & 6 luật bất biến | Luôn đọc đầu tiên khi mở repo |
| [`../README.md`](../README.md) | Tổng quan repo, URL live, quy mô `40.000` câu, chạy local nhanh | Giới thiệu dự án cho người dùng / GitHub |
| [`APP_DEVELOPMENT.md`](./APP_DEVELOPMENT.md) | Chuẩn static web, brand Be Heard, inline Lucide SVG, Light/Dark mode, câu chữ thân thiện người học, bảo mật DOM, responsive `390×844`, `localStorage`, kiểm thử | Trước khi viết hoặc sửa HTML/CSS/JS |
| [`ENGLISH_STANDARDS.md`](./ENGLISH_STANDARDS.md) | Lệnh cấm sinh câu bằng script, chuẩn Conversational American English, bảng UK→US, 10 ngữ cảnh, QA 2 lớp | Trước khi biên soạn hoặc rà soát nội dung tiếng Anh |
| [`ADDING_NEW_PROJECT.md`](./ADDING_NEW_PROJECT.md) | Checklist tạo thư mục con độc lập & schema đăng ký `projects.json` (icon key Lucide, `fallbackStats` tinh gọn) | Khi khởi tạo ứng dụng con mới |
| [`GIT_AND_DEPLOY.md`](./GIT_AND_DEPLOY.md) | Nhánh `main`, `.nojekyll`, `core.fileMode false` trên `/mnt/DATA`, chuẩn commit, deploy GitHub Pages | Trước khi commit, push hoặc kiểm tra Pages |

---

## 2. Tài Liệu Dự Án Con

### `EnglishGrammar/` — Grammar Master (`v3.4.0` · 40.000 câu — 100% · Tự khép kín)

| File | Mục đích | Khi nào cần đọc |
| --- | --- | --- |
| [`../EnglishGrammar/AGENTS.md`](../EnglishGrammar/AGENTS.md) | Router cục bộ độc lập (`<= 60` dòng), quy tắc bất biến & 3 lệnh kiểm tra bắt buộc | Trước mọi thay đổi trong `EnglishGrammar/` |
| [`../EnglishGrammar/README.md`](../EnglishGrammar/README.md) | Giới thiệu tính năng `v3.4.0`, cấu trúc thư mục độc lập & hướng dẫn chạy local / deploy | Tổng quan nhanh ứng dụng Grammar Master |
| [`../EnglishGrammar/docs/DEVELOPMENT.md`](../EnglishGrammar/docs/DEVELOPMENT.md) | Chuẩn phát triển độc lập, OS-agnostic: static web, A11y, responsive `390×844`, token Light/Dark, motion 60fps, bảo mật DOM, Git & Pages | Trước khi sửa HTML/CSS/JS hoặc deploy riêng `EnglishGrammar/` |
| [`../EnglishGrammar/docs/ARCHITECTURE.md`](../EnglishGrammar/docs/ARCHITECTURE.md) | Sơ đồ Mermaid, hợp đồng 7 module JS (gồm `icons.js`), header 2 nút, preset `userBase`, schema `manifest.json`, bảng 20 chủ đề | Khi sửa frontend JS/CSS/HTML hoặc tích hợp dữ liệu |
| [`../EnglishGrammar/docs/DATA_WORKFLOW.md`](../EnglishGrammar/docs/DATA_WORKFLOW.md) | Hiện trạng `40.000` câu (100%), bảo trì câu hỏi, thêm chủ đề mới, tham chiếu CLI (`validate_db.py` đã gộp sẵn toàn bộ rule Schema v2) | Khi thêm/sửa dữ liệu JSON hoặc chạy scripts |
| [`../EnglishGrammar/docs/AUTHORING_GUIDE.md`](../EnglishGrammar/docs/AUTHORING_GUIDE.md) | Hiến pháp biên soạn chi tiết (20 chủ đề, Schema v2), quy tắc chống mơ hồ, quota/tỷ lệ từng mode, ví dụ PASS/FAIL, rubric QA 10 cổng | Trước khi viết hoặc chấm duyệt câu hỏi mới |

*(Ghi chú: File `EnglishGrammar/data/schema.json` trước đây đã được gộp trực tiếp toàn bộ ràng buộc vào [`../EnglishGrammar/scripts/validate_db.py`](../EnglishGrammar/scripts/validate_db.py) để thư mục `data/` thuần runtime — chỉ giữ `manifest.json` và `topics/`.)*
