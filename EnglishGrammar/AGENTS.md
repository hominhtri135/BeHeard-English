# AGENTS.md — EnglishGrammar (`Grammar Master`)

> **Phạm vi:** Dự án con độc lập **Grammar Master (`v3.0.0` ready)** — luyện ngữ pháp tiếng Anh Mỹ giao tiếp (`A1–B1`), **20 chủ đề (đủ 12 thì chuẩn + 8 trọng tâm) × 4 chế độ** (`mc`, `order`, `fill`, `error`) × **500 câu** = **40.000 câu (100%)** (`280 curated + 39.720 authored`, `14.907 altAnswers`, ~`38M`).
> **Kế thừa:** Tuân thủ toàn bộ 6 luật gốc trong [`../AGENTS.md`](../AGENTS.md).

## Bảng Định Tuyến Đọc Tài Liệu

| Khi bạn cần... | Đọc đúng file này |
| --- | --- |
| Kiến trúc, hợp đồng 7 module JS (`icons.js`), Light/Dark mode & bất biến | [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) |
| Hiện trạng `40.000` câu, bảo trì câu hỏi, thêm chủ đề mới & CLI scripts | [`docs/DATA_WORKFLOW.md`](./docs/DATA_WORKFLOW.md) |
| Hiến pháp biên soạn Anh–Mỹ (20 chủ đề), ví dụ PASS/FAIL & QA 2 lớp | [`docs/AUTHORING_GUIDE.md`](./docs/AUTHORING_GUIDE.md) |
| Quy chuẩn Schema v2 & kiểm định kỹ thuật (thuần Python, gộp sẵn) | [`scripts/validate_db.py`](./scripts/validate_db.py) |
| Hướng dẫn sử dụng cho người học / chạy local qua root `./start.sh` | [`README.md`](./README.md) |

## 7 Bất Biến Sống Còn (DO NOT BREAK)

1. **Cấm sinh câu bằng script:** Mọi câu hỏi phải viết tay; `source` chỉ nhận `curated` / `authored` / `manual` (`source != "generated"`).
2. **Không sửa tay `data/manifest.json`:** Luôn sinh lại bằng `PYTHONDONTWRITEBYTECODE=1 python3 scripts/build_manifest.py --require-all`.
3. **Không xáo trộn `opts` ở dạng `error`:** Giữ cố định thứ tự trái → phải khớp thẻ `[A:]`, `[B:]`, `[C:]`, `[D:]` trong câu.
4. **Tách `optHints` khỏi `opts` ở `word_type`:** Không nhét nhãn từ loại `(noun)` vào `opts`; giữ mảng `optHints` 4 phần tử đi cùng khi shuffle.
5. **Bảo toàn 280 câu `source: "curated"` & `data/` thuần runtime:** 14 chủ đề gốc (`LEGACY_TOPICS`) giữ nguyên `0001..0010` của `mc` & `order` trong `data/topics/` (`curated_n >= 10`; bản gốc trước đây ở `data/curated/` lưu tại Git `f37b271`). Thư mục `data/` chỉ chứa `manifest.json` và `topics/`.
6. **Không thêm TTS / audio / `offline-bundle.js`:** App thuần nhẹ; dùng inline Lucide SVG (`js/icons.js`), Light/Dark mode (`beheard_grammar_v2_theme`), câu chữ thân thiện người học (không lộ thuật ngữ dev hay phase nội bộ).
7. **Giữ nguyên đường dẫn tương đối (`./${file}`):** Trường `modes.<mode>.file` trong `manifest.json` **đã có sẵn prefix `data/topics/...`** — không nhân đôi `./data/data/...` và cấm leading `/`.

## 3 Lệnh Kiểm Tra Bắt Buộc Trước Khi Kết Thúc

Chạy trong thư mục `EnglishGrammar/`:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 scripts/validate_db.py --all --strict --min-count 500 --report
PYTHONDONTWRITEBYTECODE=1 python3 scripts/build_manifest.py --require-all
node scripts/test_engine.mjs
```

*(Dùng chung `.nojekyll` và `./start.sh` ở root monorepo. Nếu sửa JS/CSS/HTML, chạy thêm `node --check js/*.js` và kiểm tra Light/Dark mode + mobile `390×844`.)*
