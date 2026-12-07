# AGENTS.md — EnglishGrammar (`Grammar Master`)

> **Phạm vi:** Dự án con độc lập **Grammar Master (v2)** — luyện ngữ pháp tiếng Anh Mỹ giao tiếp (`A1–B1`), **14 chủ đề × 4 chế độ** (`mc`, `order`, `fill`, `error`), hiện có **5.600 câu** (Phase 2: 100/mode, **20%** mục tiêu dài hạn **28.000 câu** = 500/mode).
> **Kế thừa:** Tuân thủ toàn bộ 6 luật gốc trong [`../AGENTS.md`](../AGENTS.md).

## Bảng Định Tuyến Đọc Tài Liệu

| Khi bạn cần... | Đọc đúng file này |
| --- | --- |
| Kiến trúc, hợp đồng 6 module JS & các bất biến cấm phá vỡ | [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) |
| Quy trình sửa câu hỏi, mở rộng `50 → 500`, thêm thì mới & CLI scripts | [`docs/DATA_WORKFLOW.md`](./docs/DATA_WORKFLOW.md) |
| Hiến pháp biên soạn tiếng Anh Mỹ, ví dụ PASS/FAIL & rubric QA 2 lớp | [`docs/AUTHORING_GUIDE.md`](./docs/AUTHORING_GUIDE.md) |
| Schema JSON Draft 2020-12 (v2) | [`data/schema.json`](./data/schema.json) |
| Hướng dẫn sử dụng cho người học / chạy local | [`README.md`](./README.md) |

## 7 Bất Biến Sống Còn (DO NOT BREAK)

1. **Cấm sinh câu bằng script:** Mọi câu hỏi phải viết tay; `source` chỉ nhận `curated` / `authored` / `manual` (`source != "generated"`).
2. **Không sửa tay `data/manifest.json`:** Luôn sinh lại bằng `python3 scripts/build_manifest.py --require-all`.
3. **Không xáo trộn `opts` ở dạng `error`:** Giữ cố định thứ tự trái → phải khớp thẻ `[A:]`, `[B:]`, `[C:]`, `[D:]` trong câu.
4. **Tách `optHints` khỏi `opts` ở `word_type`:** Không nhét nhãn từ loại `(noun)` vào `opts`; giữ mảng `optHints` 4 phần tử đi cùng khi shuffle.
5. **Giữ nguyên `data/curated/`:** 14 file legacy (`280` câu gốc) là mốc tham chiếu bất biến — không sửa, không xóa.
6. **Không thêm TTS / audio / `offline-bundle.js`:** App thuần nhẹ, xử lý `file://` bằng banner hướng dẫn có sẵn.
7. **Giữ nguyên đường dẫn tương đối (`./${file}`):** Trường `modes.<mode>.file` trong `manifest.json` **đã có sẵn prefix `data/topics/...`** — không nhân đôi `./data/data/...` và cấm leading `/`.

## 3 Lệnh Kiểm Tra Bắt Buộc Trước Khi Kết Thúc

Chạy trong thư mục `EnglishGrammar/`:

```bash
python3 scripts/validate_db.py --all --strict
python3 scripts/build_manifest.py --require-all
node scripts/test_engine.mjs
```

*(Nếu có sửa JS frontend, chạy thêm `node --check js/*.js` và kiểm tra giao diện mobile `390×844`.)*
