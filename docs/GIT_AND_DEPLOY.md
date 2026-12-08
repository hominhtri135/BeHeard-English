# Quy Trình Git & Deploy GitHub Pages — BeHeard-English

- **Repository:** `hominhtri135/BeHeard-English` (`https://github.com/hominhtri135/BeHeard-English`)
- **Nhánh chính & deploy:** `main` → GitHub Pages publish từ `main` / `/ (root)` kết hợp file rỗng `.nojekyll` ở root (tắt Jekyll cho toàn bộ monorepo; app con không cần nhân bản `.nojekyll` trừ khi tách repo độc lập).
- **URL live:**
  - Portal trang chủ: `https://hominhtri135.github.io/BeHeard-English/`
  - Dự án con: `https://hominhtri135.github.io/BeHeard-English/<SubProject>/`
  - Grammar Master: `https://hominhtri135.github.io/BeHeard-English/EnglishGrammar/`

---

## 1. Lưu Ý Quan Trọng Khi Làm Việc Trên `/mnt/DATA` (Linux)

Phân vùng `/mnt/DATA` thường được mount dạng NTFS/exFAT khiến mọi file mang quyền `0777`. Nếu không tắt theo dõi `fileMode`, `git status` / `git diff` sẽ báo thay đổi giả hàng loạt.

Luôn đảm bảo cấu hình cục bộ cho repo:

```bash
git config core.fileMode false
```

Kiểm tra lại:

```bash
git config --get core.fileMode   # kỳ vọng: false
```

*(Với script shell như `start.sh` cần quyền chạy trên Linux/macOS khi clone từ GitHub, đặt bit executable trong Git index bằng `git update-index --chmod=+x start.sh` khi tạo mới.)*

---

## 2. Quy Chuẩn Commit Message (Conventional + Scope)

Định dạng: `<type>(<scope>): <mô tả ngắn gọn, rõ tác động>`

| Type | Khi nào dùng | Ví dụ |
| --- | --- | --- |
| `feat` | Tính năng mới | `feat(grammar): add keyboard shortcuts in focus mode` |
| `fix` | Sửa lỗi logic / UI / responsive | `fix(portal): prevent card overflow on 390px viewport` |
| `data` | Thêm/sửa/QA câu hỏi & rebuild manifest | `data(grammar): expand present_simple to 100 items per mode` |
| `docs` | Cập nhật `AGENTS.md`, `README.md`, `docs/` | `docs(root): add modular agent rules and routing hub` |
| `test` | Thêm/sửa unit test hoặc validator | `test(grammar): cover plural possessive edge cases` |
| `chore` | Cấu hình repo, `.gitignore`, `start.sh` | `chore(root): configure root start script and gitignore` |

**Scope gợi ý:** `root`, `portal`, `grammar` (cho `EnglishGrammar/`), hoặc tên ngắn của dự án con mới (`vocab`, `listening`, `speaking`).

---

## 3. Những Thứ Tuyệt Đối KHÔNG Commit

Đã khai báo trong `.gitignore` ở root — luôn rà soát bằng `git status` trước khi `git add`:

- File sao lưu / tạm: `*.bak`, `*.tmp`, `*.log`, `*.swp`, `.DS_Store`, `Thumbs.db`
- Cache / môi trường: `__pycache__/`, `*.py[cod]`, `.pytest_cache/`, `.venv/`, `venv/`, `node_modules/`
- IDE cá nhân: `.vscode/`, `.idea/`
- Bundle cấm: `*offline-bundle*.js`
- Biến môi trường & bí mật: `.env`, `.env.*`, API key, token cá nhân
- **Script sinh câu hỏi tự động** (tuyệt đối cấm tạo/lưu trong repo)
- Ảnh screenshot / báo cáo tạm sinh ra khi chạy Playwright E2E

---

## 4. Checklist Trước Khi Push

```bash
# 1. Kiểm tra danh bạ portal
python3 -m json.tool projects.json > /dev/null
bash -n start.sh

# 2. Kiểm tra dự án con bị thay đổi (VD EnglishGrammar)
cd EnglishGrammar
PYTHONDONTWRITEBYTECODE=1 python3 scripts/validate_db.py --all --strict --min-count 500
PYTHONDONTWRITEBYTECODE=1 python3 scripts/build_manifest.py --require-all
node scripts/test_engine.mjs
node --check js/*.js
cd ..

# 3. Kiểm tra không có đường dẫn leading-slash hoặc file rác
git status
git diff --stat
```

> Nếu bạn có sửa file trong `data/topics/`, **luôn chạy lại `build_manifest.py`** và commit kèm `data/manifest.json` để cập nhật `updatedAt` (cache-busting `?v=...`).

---

## 5. Kiểm Tra Trạng Thái Deploy GitHub Pages

Sau khi push lên `main` (chỉ push khi người dùng yêu cầu), GitHub Pages thường mất **1–2 phút** để build & publish. Kiểm tra nhanh bằng GitHub CLI (`gh`):

```bash
# Xem cấu hình Pages hiện tại (branch, path, html_url, status)
gh api repos/hominhtri135/BeHeard-English/pages

# Xem bản build Pages gần nhất
gh api repos/hominhtri135/BeHeard-English/pages/builds/latest

# Kiểm tra HTTP 200 cho portal & dự án con
curl -sI https://hominhtri135.github.io/BeHeard-English/ | head -n 1
curl -sI https://hominhtri135.github.io/BeHeard-English/EnglishGrammar/ | head -n 1
```

Nếu trình duyệt vẫn hiện bản cũ sau khi deploy `"status": "built"`, nhấn hard-reload (`Ctrl+Shift+R`) — `manifest.json` được fetch với `cache: 'no-cache'` nên các file JSON dữ liệu sẽ tự tải lại ngay khi `version` hoặc `updatedAt` thay đổi.
