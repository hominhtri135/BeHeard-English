# Mục Lục Tài Liệu — BeHeard-English

Hệ thống tài liệu được thiết kế theo mô hình **tách lớp & đọc theo nhu cầu (Modular On-Demand Docs)**:
- Các file `AGENTS.md` luôn giữ **siêu gọn** để làm bảng định tuyến.
- Toàn bộ quy chuẩn chi tiết nằm ở các file chuyên đề trong `docs/` (dùng chung) và `<SubProject>/docs/` (riêng từng dự án con).

---

## 1. Tài Liệu Cấp Root (Dùng Chung Toàn Monorepo)

| File | Mục đích | Khi nào cần đọc |
| --- | --- | --- |
| [`../AGENTS.md`](../AGENTS.md) | Router luật cốt lõi (`<= 85` dòng) & 6 luật bất biến | Luôn đọc đầu tiên khi mở repo |
| [`../README.md`](../README.md) | Tổng quan repo, URL live, chạy local nhanh | Giới thiệu dự án cho người dùng / GitHub |
| [`APP_DEVELOPMENT.md`](./APP_DEVELOPMENT.md) | Chuẩn kiến trúc static web, brand UI Be Heard, bảo mật DOM, responsive `390×844`, `localStorage`, kiểm thử | Trước khi viết hoặc sửa HTML/CSS/JS |
| [`ENGLISH_STANDARDS.md`](./ENGLISH_STANDARDS.md) | Lệnh cấm sinh câu bằng script, chuẩn Conversational American English, bảng UK→US, 10 ngữ cảnh, QA 2 lớp | Trước khi biên soạn hoặc rà soát nội dung tiếng Anh |
| [`ADDING_NEW_PROJECT.md`](./ADDING_NEW_PROJECT.md) | Checklist tạo thư mục con độc lập & schema đăng ký `projects.json` | Khi khởi tạo ứng dụng con mới |
| [`GIT_AND_DEPLOY.md`](./GIT_AND_DEPLOY.md) | Nhánh `main`, `.nojekyll`, `core.fileMode false` trên `/mnt/DATA`, chuẩn commit, deploy GitHub Pages | Trước khi commit, push hoặc kiểm tra Pages |

---

## 2. Tài Liệu Dự Án Con

### `EnglishGrammar/` — Grammar Master (v2)

| File | Mục đích | Khi nào cần đọc |
| --- | --- | --- |
| [`../EnglishGrammar/AGENTS.md`](../EnglishGrammar/AGENTS.md) | Router cục bộ (`<= 60` dòng), 7 bất biến sống còn, 3 lệnh kiểm tra bắt buộc | Trước mọi thay đổi trong `EnglishGrammar/` |
| [`../EnglishGrammar/README.md`](../EnglishGrammar/README.md) | Giới thiệu tính năng & hướng dẫn sử dụng cho người học / biên tập viên | Tổng quan nhanh ứng dụng Grammar Master |
| [`../EnglishGrammar/docs/ARCHITECTURE.md`](../EnglishGrammar/docs/ARCHITECTURE.md) | Sơ đồ Mermaid, hợp đồng 6 module JS, schema `manifest.json`, bảng 14 chủ đề, lưu ý kỹ thuật đã biết | Khi sửa frontend JS/CSS/HTML hoặc tích hợp dữ liệu |
| [`../EnglishGrammar/docs/DATA_WORKFLOW.md`](../EnglishGrammar/docs/DATA_WORKFLOW.md) | Sửa câu hỏi, mở rộng cuốn chiếu `50 → 500`, thêm 6 thì còn thiếu, tham chiếu CLI scripts | Khi thêm/sửa dữ liệu JSON hoặc chạy scripts |
| [`../EnglishGrammar/docs/AUTHORING_GUIDE.md`](../EnglishGrammar/docs/AUTHORING_GUIDE.md) | Hiến pháp biên soạn chi tiết, quota/tỷ lệ từng mode, ví dụ PASS/FAIL, rubric QA 10 cổng | Trước khi viết hoặc chấm duyệt câu hỏi mới |
| [`../EnglishGrammar/data/schema.json`](../EnglishGrammar/data/schema.json) | JSON Schema Draft 2020-12 kiểm chuẩn từng file `data/topics/<topic>/<mode>.json` | Khi kiểm tra cấu trúc trường hoặc thêm chủ đề mới |
