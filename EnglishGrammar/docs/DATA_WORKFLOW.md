# Quy Trình Quản Lý & Mở Rộng Dữ Liệu — EnglishGrammar

Tài liệu này hướng dẫn sửa câu hỏi, mở rộng ngân hàng cuốn chiếu từ **50 → 500 câu/chế độ/chủ đề**, thêm **6 thì tiếng Anh còn thiếu**, và tra cứu đầy đủ cờ CLI của các script.

> **Nhắc lại luật bất biến:** 100% câu hỏi phải **biên soạn thủ công** chuẩn tiếng Anh Mỹ theo [`AUTHORING_GUIDE.md`](./AUTHORING_GUIDE.md) và [`../../docs/ENGLISH_STANDARDS.md`](../../docs/ENGLISH_STANDARDS.md). **CẤM** viết script sinh/hoán vị câu; `source: "generated"` bị chặn ở cả `schema.json`, `validate_db.py` và `build_manifest.py`.

---

## 1. Hiện Trạng Kho Dữ Liệu (v2.7.0 — 20 Chủ Đề × 250/Mode — Mốc 50%)

Số liệu thực tế từ `data/manifest.json` (`schemaVersion: 2`, `version: "2.7.0"`, cập nhật `2026-12-07`):

- **Tổng số câu:** **`20.000`** câu (`500%` Phase 1 `4.000` · **`50.0%`** mục tiêu dài hạn **`40.000`** câu).
- **Tệp dữ liệu:** **`80 / 80`** file (`20` chủ đề × `4` mode × `250` câu/file = `5.000` `mc` + `5.000` `order` + `5.000` `fill` + `5.000` `error`).
- **Nguồn gốc (`sources`):** `280` `curated` (10 `mc` + 10 `order` / 14 chủ đề gốc, bảo tồn từ `data/curated/`) + `19.720` `authored` + `0` `manual`.
- **Phân bổ độ khó:** `easy: 8.960 (44.8%)` · `medium: 8.000 (40.0%)` · `hard: 3.040 (15.2%)` (đồng đều `112E / 100M / 38H` trên cả `80/80` file).
- **Hội thoại ngắn A/B (`miniDialogues`):** `3.000` (`1.500` `mc` + `1.500` `fill` = `30.0%` trên `10.000` câu `mc` + `fill`; `0` ở `order` & `error`).
- **Mẹo nói kiểu Mỹ (`tips`):** `9.825` (`49.1%` tổng số câu).
- **Trạng thái kiểm định:** `0` error, `0` warning (`validate_db.py --all --strict --min-count 250`), `30/30` unit test (`test_engine.mjs`).

---

## 2. Quy Trình Sửa 1 Câu Hỏi Có Sẵn

1. Mở đúng file `data/topics/<topic_id>/<mode>.json` (tuyệt đối **không** sửa `data/curated/`).
2. **Giữ nguyên `id`** của câu (để không làm hỏng lịch sử `seen`/`wrong` đã lưu trong `localStorage` của người học).
3. Giữ `source` hợp lệ:
   - Câu `0001`–`0010` của `mc`/`order` giữ `"curated"` (validator yêu cầu `>= 10` câu `curated` khi `N >= 50`).
   - Các câu còn lại giữ `"authored"` hoặc đổi sang `"manual"` nếu chỉnh sửa/bổ sung thủ công.
4. Nếu sửa câu `error`, cập nhật đồng bộ cả `q` (`[A:...]..[D:...]`), `opts`, `a`, `correction`, và `correctedSentence`.
5. Nếu sửa câu `order`, bảo đảm `tokens` là từ đơn không chứa khoảng trắng và khớp multiset với `a` + mọi `altAnswers`.
6. Chạy kiểm định & cập nhật manifest (từ thư mục `EnglishGrammar/`):
   ```bash
   python3 scripts/validate_db.py --topic <topic_id> --strict --report
   python3 scripts/build_manifest.py --require-all
   node scripts/test_engine.mjs
   ```

---

## 3. Quy Trình Mở Rộng Cuốn Chiếu (`50 → 100 → ... → 500` câu/mode)

1. **Nối tiếp ID, không đánh số lại:** Thêm câu mới vào cuối mảng `"items"` bắt đầu từ `0051` → `0500` (4 chữ số có số 0 ở đầu, VD `ps_mc_0051`). Đặt `"source": "authored"` hoặc `"manual"`.
2. **Triển khai theo từng đợt `+50` hoặc `+100` câu:**
   - Khuyến nghị điều phối bằng **`/swarm`** theo từng sóng (tách tác giả viết từng chủ đề và reviewer QA Lớp 2 độc lập, đối chiếu đầy đủ 10 cổng trong [`AUTHORING_GUIDE.md`](./AUTHORING_GUIDE.md)).
   - Với `mc` & `error`, chủ động cân bằng 4 đáp án `A / B / C / D` ngay từ khi lập dàn ý (tránh dồn lỗi `error` vào slot `B`).
3. **Ngưỡng tỷ lệ trong `validate_db.py` tự động co giãn theo `N`:**

| Tiêu chí | Công thức chấp nhận (`validate_db.py`) | Khi `N = 50` | Khi `N = 100` | Khi `N = 250` | Khi `N = 500` |
| --- | --- | :-: | :-: | :-: | :-: |
| `curated` (`mc`, `order`, 14 topic gốc) | `>= 10` (khi `N >= 50`) | `>= 10` | `>= 10` | `>= 10` | `>= 10` |
| `difficulty`: `easy` | `[0.38, 0.52] × N` | `19–26` | `38–52` | `95–130` | `190–260` |
| `difficulty`: `medium` | `[0.34, 0.46] × N` | `17–23` | `34–46` | `85–115` | `170–230` |
| `difficulty`: `hard` | `[0.10, 0.22] × N` | `5–11` | `10–22` | `25–55` | `50–110` |
| `miniDialogues` (`mc`, `fill`) | `[0.22, 0.40] × N` | `11–20` | `22–40` | `55–100` | `110–200` |
| `miniDialogues` (`order`, `error`) | `== 0` | `0` | `0` | `0` | `0` |
| Số `context` khác nhau / tối đa mỗi loại | `>= 7` / `<= 0.24 × N` | `>= 7` / `<= 12` | `>= 7` / `<= 24` | `>= 7` / `<= 60` | `>= 7` / `<= 120` |
| Số `subskill` khác nhau / tối đa mỗi loại | `>= 5` / `<= 0.30 × N` | `>= 5` / `<= 15` | `>= 5` / `<= 30` | `>= 5` / `<= 75` | `>= 5` / `<= 150` |
| Cân bằng `A/B/C/D` (`mc`, `error`) | `[round(0.20*N), round(0.30*N)]` | `10–15` | `20–30` | `50–75` | `100–150` |
| Độ phủ `tip` | `>= 0.30 × N` | `>= 15` | `>= 30` | `>= 75` | `>= 150` |
| Trùng câu hoàn chỉnh chéo 4 mode | `<= 3` / chủ đề | `<= 3` | `<= 3` | `<= 3` | `<= 3` |

4. **Kiểm tra đạt mốc mới** (VD khi nâng lên 250 câu/mode):
   ```bash
   python3 scripts/validate_db.py --all --strict --min-count 250 --report
   python3 scripts/validate_db.py --progress --min-count 250 --target-count 500
   python3 scripts/build_manifest.py --require-all
   node scripts/test_engine.mjs
   ```

---

## 4. 6 Thì Tiếng Anh Mở Rộng (Đã Hoàn Tất — 12/12 Thì)

Cả 6 thì bổ sung (`category: "tenses"`) đã được tích hợp đủ và đồng bộ `250` câu/mode (tổng `20` chủ đề):

| # | `topic.id` | Prefix gợi ý | Tên tiếng Anh | Tên tiếng Việt | Level gợi ý |
| :-: | --- | :-: | --- | --- | :-: |
| 1 | `past_cont` | `pac` | Past Continuous | Quá khứ tiếp diễn | A2 |
| 2 | `future_cont` | `fc` | Future Continuous | Tương lai tiếp diễn | B1 |
| 3 | `future_perf` | `fp` | Future Perfect | Tương lai hoàn thành | B1 |
| 4 | `present_perf_cont` | `ppc` | Present Perfect Continuous | Hiện tại hoàn thành tiếp diễn | B1 |
| 5 | `past_perf_cont` | `papc` | Past Perfect Continuous | Quá khứ hoàn thành tiếp diễn | B1 |
| 6 | `future_perf_cont` | `fpc` | Future Perfect Continuous | Tương lai hoàn thành tiếp diễn | B1 |

### Các file cần cập nhật (chỉ 4 nơi)

1. **`data/schema.json`:** Thêm ID chủ đề mới vào mảng `$defs.topicId.enum` (regex `id` hiện là `^[a-z0-9_]+$` nên không cần đổi).
2. **`scripts/validate_db.py`:**
   - Thêm `<topic_id>: "<prefix>"` vào dict `TOPIC_PREFIXES` (dòng 37).
   - **Lưu ý quan trọng (`validate_db.py:1268`):** Hiện tại rule `curated_n < 10` áp cho mọi topic khi `mode in ("mc", "order") and n >= 50`. Vì 6 thì mới **không có file legacy** trong `data/curated/`, hãy giới hạn rule này chỉ áp cho các chủ đề có sẵn `data/curated/<topic>.json` (14 chủ đề ban đầu).
3. **`scripts/build_manifest.py`:** Thêm metadata object (`id`, `name`, `nameVi`, `category: "tenses"`, `level`, `prefix`) vào danh sách `TOPICS_META` (dòng 83).
4. **`data/topics/<new_topic>/`:** Tạo 4 file `mc.json`, `order.json`, `fill.json`, `error.json` (mỗi file `>= 50` câu biên soạn thủ công, qua đủ QA 2 lớp).

> **KHÔNG cần sửa HTML/JS frontend!** Toàn bộ thẻ chủ đề, bộ lọc tìm kiếm, quota, thống kê độ phủ và bảng lịch sử đều render động từ `data/manifest.json`. *(Ghi chú nhỏ: cân nhắc đổi chuỗi toast `'Tổng ôn 14 chủ đề'` tại `js/app.js:439` sang `${allTopicIds.length}` cho khớp số mới, và cập nhật `fallbackStats` ở `../projects.json`.)*

---

## 5. Tham Chiếu Lệnh CLI Thực Tế

Chạy tất cả lệnh bên dưới trong thư mục `EnglishGrammar/`.

### `scripts/validate_db.py` (Read-only Technical QA)

| Cờ CLI | Ý nghĩa |
| --- | --- |
| `--topic ID` | Kiểm tra 1 chủ đề (có thể lặp lại nhiều lần) |
| `--all` | Kiểm tra toàn bộ 20 chủ đề |
| `--strict` | Nâng thiếu file, thiếu `min-count` và mọi lệch tỷ lệ thành **error** (exit code khác `0`) |
| `--report` | In bảng thống kê chi tiết độ khó, ngữ cảnh, hội thoại, `tip`, cân bằng A/B/C/D |
| `--progress` | In bảng tiến độ tất cả chủ đề × 4 mode so với `--min-count` và `--target-count` |
| `--min-count N` | Số câu tối thiểu mỗi file mode (mặc định: `50`) |
| `--target-count N` | Mục tiêu dài hạn mỗi file cho `--progress` (mặc định: `500`) |
| `--sample N` | In ngẫu nhiên `N` câu để đọc duyệt QA Lớp 2 |
| `--seed SEED` | Seed cố định cho `--sample` |
| `--data-dir PATH` | Trỏ tới thư mục `data` tùy chỉnh (mặc định tự nhận diện) |

```bash
python3 scripts/validate_db.py --all --strict --report
python3 scripts/validate_db.py --topic present_simple --topic past_simple --strict
python3 scripts/validate_db.py --progress
python3 scripts/validate_db.py --topic word_type --sample 12 --seed 42
```

### `scripts/build_manifest.py` (Manifest Builder)

| Cờ CLI | Ý nghĩa |
| --- | --- |
| `--require-all` | Thoát khác `0` nếu thiếu bất kỳ file nào trong 80 file `<topic>/<mode>.json` |
| `--data-dir PATH` | Trỏ tới thư mục `data` tùy chỉnh (mặc định tự nhận diện) |
| `--output PATH` | Ghi đè đường dẫn file output (mặc định `<data-dir>/manifest.json`) |
| `--quiet` | Tắt log thông tin |

```bash
python3 scripts/build_manifest.py --require-all
```

### `scripts/test_engine.mjs` (Node.js Unit & Full-Bank Tests)

Không dùng cờ CLI — chạy trực tiếp `30` bài test (`db-loader`, `quiz-engine`, `grader`, `storage`) kèm tự chấm 100% kho câu hỏi thật (`20.000` đáp án chính + `6.846` `altAnswers` + `5.000/5.000` `order` token multisets):

```bash
node scripts/test_engine.mjs
```
