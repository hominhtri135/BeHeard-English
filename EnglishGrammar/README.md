# Be Heard | Grammar Master (`v3.2.0`)

Ứng dụng web luyện tập và củng cố **ngữ pháp tiếng Anh** (chuẩn Anh–Mỹ, trình độ **A1–B1**) dành cho người học Việt Nam. Ứng dụng hoàn toàn tĩnh (HTML + CSS + ES Modules thuần), tải lười (lazy-load) từng gói JSON theo chủ đề/thể loại và tương thích trực tiếp với **GitHub Pages** (URL chính thức: https://beheard-english.github.io/EnglishGrammar/, đồng thời hỗ trợ subpath `/BeHeard-English/EnglishGrammar/`).

## Tính năng nổi bật

- **Ngân hàng 40.000 câu biên soạn thủ công (100% hoàn thiện):** **20 chủ đề** (đủ **12 thì tiếng Anh chuẩn** + 8 chủ đề ngữ pháp trọng tâm) × **4 dạng bài** × **500 câu** (`280 curated + 39.720 authored + 0 generated`, **`14.907` `altAnswers`**, ~`38M`).
- **4 dạng bài tập tương tác:**
  - **Trắc nghiệm (`mc`)** — chọn đáp án đúng A/B/C/D (có hội thoại ngắn `A:/B:` và gợi ý từ loại cho `word_type`).
  - **Sắp xếp câu (`order`)** — chạm từ tạo câu, hỗ trợ Hoàn tác / Xóa hết và `10.651` đáp án tương đương (`altAnswers`).
  - **Điền từ (`fill`)** — tự động chấp nhận dạng viết tắt (`doesn't` = `does not`, `won't` = `will not`, `can't` = `cannot`), biến thể Anh–Mỹ (`traveled`/`travelled`, `gotten`/`got`, `canceled`/`cancelled`...) cùng `4.256` `altAnswers`, đồng thời bảo vệ sở hữu cách (`Tom's`, `parents'`).
  - **Tìm lỗi sai (`error`)** — giữ nguyên thứ tự `[A:] → [D:]` trong câu, chạm trực tiếp vào cụm gạch chân hoặc nút A/B/C/D bên dưới; hiện sửa lỗi chi tiết + câu hoàn chỉnh.
- **Tùy chỉnh đề linh hoạt:** Chọn không giới hạn `1..20` chủ đề, lọc theo **độ khó (A1/A2/B1)**, **10 ngữ cảnh giao tiếp thực tế**, và **câu đơn / hội thoại A–B**.
- **Ưu tiên câu mới chưa làm (`unseen_first`):** Tự xoay vòng các câu cũ nhất (LRU) khi đã phủ hết ngân hàng, không trùng lặp trong cùng chu kỳ.
- **Trải nghiệm học hiện đại:**
  - Giao diện **Light / Dark mode** (mặc định theo `prefers-color-scheme`, anti-flash inline `<script>` trong `<head>`, lưu tại `beheard_grammar_v2_theme`).
  - Bộ biểu tượng **inline Lucide SVG** tự khép kín (`js/icons.js`, không phụ thuộc CDN icon ngoài, hạn chế emoji).
  - Câu chữ thân thiện người học (không hiện thuật ngữ kỹ thuật hay chỉ số phase nội bộ trên UI).
  - Thiết lập bài tập lai tự động (**`Từng bước`** 3 bước gọn nhẹ trên mobile `≤ 600px` / **`Đầy đủ`** trên desktop `> 600px`), thẻ chủ đề tối giản (`2` cột mobile / `3` cột desktop), lưới dạng bài `2×2` và bộ tăng/giảm số câu `[−][số][+]` (`±5`).
  - Chế độ **Chấm khi nộp bài (`exam`)** & **Chấm ngay (`instant`)**, hiển thị **Cuộn (`scroll`)** & **Từng câu (`focus`)**, đồng hồ bấm giờ (có **Tạm dừng** che đề), **Mẹo phát âm & sử dụng**, kho **Ôn câu sai**, thống kê độ phủ & sao lưu/khôi phục tệp JSON.
- Thuần nhẹ, **không âm thanh / TTS**, không cần build step hay backend.

---

## Cấu trúc thư mục

```text
EnglishGrammar/
├── index.html                  # Giao diện chính (anti-flash theme script, ES module entry, ./)
├── AGENTS.md                   # Router luật cục bộ cho AI agents (<= 60 dòng)
├── README.md                   # Tài liệu hướng dẫn này
├── css/
│   └── style.css               # Responsive 390×844 + bảng màu Light / Dark mode Be Heard
├── js/
│   ├── icons.js                # Inline Lucide SVG icon registry tự khép kín (không CDN)
│   ├── storage.js              # Lưu cài đặt, tiến độ, lịch sử, theme & sao lưu/khôi phục JSON
│   ├── db-loader.js            # Lazy-load ./data/manifest.json & các tệp JSON với cache bộ nhớ
│   ├── quiz-engine.js          # Phân bổ quota, lọc độ khó/ngữ cảnh/hội thoại, chống trùng lặp
│   ├── grader.js               # Chuẩn hóa văn bản, viết tắt, Anh–Mỹ & chấm điểm 4 dạng bài
│   ├── renderer.js             # Render DOM an toàn (escapeHtml, DocumentFragment, không inline on*=)
│   └── app.js                  # Điều phối UI, theme toggle, event delegation, đồng hồ & modal
├── data/                       # Thuần runtime (~38M) — chỉ chứa JSON trình duyệt fetch()
│   ├── manifest.json           # Chỉ mục tổng hợp (tự sinh bằng scripts/build_manifest.py)
│   └── topics/
│       └── <topic_id>/         # 20 chủ đề × 4 tệp = 80 tệp JSON (500 câu/tệp)
│           ├── mc.json         # Trắc nghiệm (500 câu)
│           ├── order.json      # Sắp xếp câu (500 câu)
│           ├── fill.json       # Điền từ (500 câu)
│           └── error.json      # Tìm lỗi sai (500 câu)
├── scripts/
│   ├── validate_db.py          # Kiểm định kỹ thuật & Schema v2 (thuần Python, read-only)
│   ├── build_manifest.py       # Tạo lại data/manifest.json sau khi thêm/sửa câu hỏi
│   └── test_engine.mjs         # 30 Node.js unit & full-bank integrity tests
└── docs/
    ├── ARCHITECTURE.md         # Kiến trúc & hợp đồng 7 module JS
    ├── DATA_WORKFLOW.md        # Hiện trạng 40.000 câu, bảo trì, thêm chủ đề & CLI scripts
    └── AUTHORING_GUIDE.md      # Quy chuẩn biên soạn 100% thủ công chuẩn Anh–Mỹ
```

*(Ghi chú: Trong monorepo `BeHeard-English`, ứng dụng dùng chung `.nojekyll` và `./start.sh` ở thư mục root. Trước đây có thêm `data/schema.json` — nay mọi rule đã được gộp trực tiếp vào `scripts/validate_db.py` — và `data/curated/` — toàn bộ 280 câu gốc đã được bảo tồn với `source: "curated"` tại `0001..0010` trong `data/topics/` và lịch sử Git `f37b271`.)*

---

## Chạy trên máy tính (Local)

> **Lưu ý:** Không mở trực tiếp `index.html` bằng giao thức `file://` vì trình duyệt sẽ chặn `fetch()` JSON và ES Modules.

### Cách 1: Dùng `./start.sh` ở thư mục root (khuyên dùng)

```bash
# Tại thư mục gốc BeHeard-English/
./start.sh
```

Sau đó mở trình duyệt tại:
- **Grammar Master:** **`http://localhost:8080/EnglishGrammar/`**
- **Trang chủ portal:** `http://localhost:8080/`

*(Đổi cổng bằng biến môi trường: `PORT=9000 ./start.sh`)*

### Cách 2: Chạy trực tiếp Python

```bash
cd EnglishGrammar
python3 -m http.server 8080 --bind 127.0.0.1
```

Sau đó mở `http://localhost:8080/`.

### Cách 3: VS Code Live Server

Mở thư mục repo gốc `BeHeard-English/` (hoặc `EnglishGrammar/`) trong VS Code, cài extension **Live Server**, rồi nhấn **Go Live**.

---

## Triển khai lên GitHub Pages

Mọi đường dẫn trong ứng dụng đều dùng đường dẫn tương đối (`./css/style.css`, `./js/app.js`, `./data/manifest.json`, `../`) và dùng chung tệp `.nojekyll` ở root monorepo:

1. Đẩy mã nguồn lên GitHub repository (nhánh `main`).
2. Vào **Settings → Pages** trên GitHub → chọn **Deploy from a branch** → nhánh `main` và `/ (root)`.
3. Truy cập URL chính thức `https://beheard-english.github.io/EnglishGrammar/` (hoặc `https://<username>.github.io/BeHeard-English/EnglishGrammar/` nếu host dưới subpath).

*(Nếu tách riêng `EnglishGrammar/` thành một repository độc lập, chỉ cần thêm tệp rỗng `.nojekyll` và `start.sh` vào root repo mới.)*

---

## Hướng dẫn bảo trì / biên soạn câu hỏi

> Đọc kỹ [docs/AUTHORING_GUIDE.md](./docs/AUTHORING_GUIDE.md) và [docs/DATA_WORKFLOW.md](./docs/DATA_WORKFLOW.md) trước khi chỉnh sửa. Mọi câu hỏi phải **biên soạn thủ công** (không dùng script sinh hàng loạt), dùng tiếng Anh Mỹ tự nhiên, và vượt qua toàn bộ rule Schema v2 được tích hợp trong [scripts/validate_db.py](./scripts/validate_db.py).

### Bước 1: Chỉnh sửa hoặc bổ sung JSON

Mở tệp `data/topics/<topic_id>/<mode>.json` (ví dụ `data/topics/present_simple/mc.json`):

- **Giữ nguyên `id`** của các câu đã có để không ảnh hưởng lịch sử học của học viên; khi bổ sung vượt mốc 500 câu, nối tiếp từ `<prefix>_<mode>_0501`.
- Giữ `"source": "curated"` cho 10 câu gốc `0001..0010` của `mc`/`order` thuộc 14 chủ đề gốc; các câu mới đặt `"authored"` hoặc `"manual"` (**cấm** `"generated"`).
- Dùng 1 trong 10 `"context"` hợp lệ (`daily_life`, `family_friends`, `food_cafe`, `work_online`, `study_campus`, `travel_airport`, `shopping`, `health_sports`, `weather_weekend`, `entertainment`) và `"difficulty"`: `"easy"` (A1), `"medium"` (A2), `"hard"` (B1).
- Hội thoại ngắn (`mc` & `fill`) dùng `"A: ...\nB: ..."`; `order` & `error` luôn là câu đơn.
- Dạng `error` chứa đủ 4 thẻ `[A:...]`, `[B:...]`, `[C:...]`, `[D:...]` đúng thứ tự trái → phải, kèm `"correction"` và `"correctedSentence"`.
- Chủ đề `word_type` dạng `mc` bắt buộc có `"optHints"` gồm 4 nhãn từ loại khớp với `"opts"`.

### Bước 2: Kiểm tra chuẩn dữ liệu, cập nhật manifest & chạy unit test

```bash
cd EnglishGrammar

# 1. Kiểm định 20 chủ đề / 80 tệp / 40.000 câu ở chế độ nghiêm ngặt
PYTHONDONTWRITEBYTECODE=1 python3 scripts/validate_db.py --all --strict --min-count 500 --report

# 2. Sinh lại data/manifest.json (cập nhật tổng số câu & updatedAt cho cache-busting ?v=...)
PYTHONDONTWRITEBYTECODE=1 python3 scripts/build_manifest.py --require-all

# 3. Chạy 30 bài test Node.js + tự chấm 100% kho câu hỏi & toàn bộ altAnswers
node scripts/test_engine.mjs
```

Giao diện web tự động đọc số câu mới từ `data/manifest.json` mà **không cần sửa bất kỳ dòng JS/HTML nào**.
