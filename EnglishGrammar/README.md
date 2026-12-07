# 🚀 Be Heard | Grammar Master (v2)

Ứng dụng web luyện ngữ pháp tiếng Anh Mỹ giao tiếp tự nhiên (trình độ **A1–B1**) dành cho người học Việt Nam. Ứng dụng hoàn toàn tĩnh (HTML + CSS + ES Modules thuần), tải lười (lazy-load) từng gói JSON theo chủ đề/thể loại và tương thích trực tiếp với **GitHub Pages** (kể cả chạy dưới subpath như `/BeHeard-English/EnglishGrammar/`).

## ✨ Tính năng nổi bật

- **Ngân hàng 5.600 câu biên soạn thủ công** (Phase 2: 14 chủ đề × 4 thể loại × 100 câu — **20%** mục tiêu mở rộng **500 câu / thể loại / chủ đề = 28.000 câu**).
- **4 dạng bài tập tương tác**:
  - 📝 **Trắc nghiệm (`mc`)** — chọn đáp án đúng A/B/C/D (có hội thoại ngắn `A:/B:` và gợi ý từ loại cho `word_type`).
  - 🧩 **Sắp xếp câu (`order`)** — chạm từ tạo câu, hỗ trợ Hoàn tác / Xóa hết và nhiều đáp án tương đương (`altAnswers`).
  - ✍️ **Điền từ (`fill`)** — tự động chấp nhận dạng viết tắt (`doesn't` = `does not`, `won't` = `will not`, `can't` = `cannot`), biến thể Anh–Mỹ (`traveled`/`travelled`, `gotten`/`got`, `canceled`/`cancelled`...) mà vẫn bảo vệ sở hữu cách (`Tom's`).
  - 🔍 **Tìm lỗi sai (`error`)** — giữ nguyên thứ tự `[A:] → [D:]` trong câu, chạm trực tiếp vào cụm gạch chân hoặc nút A/B/C/D bên dưới; hiện sửa lỗi chi tiết + câu hoàn chỉnh.
- **Không giới hạn số chủ đề** (chọn 1 đến toàn bộ 14+ chủ đề), kèm lọc theo **độ khó (A1/A2/B1)**, **10 ngữ cảnh giao tiếp thực tế**, và **câu đơn / hội thoại A–B**.
- **Ưu tiên câu chưa làm (`unseen_first`)** và tự xoay vòng các câu cũ nhất khi đã phủ hết ngân hàng.
- **Chế độ Thi (`exam`) & Chấm ngay (`instant`)**, hiển thị **Cuộn (`scroll`) & Từng câu (`focus`)**, đồng hồ bấm giờ (có **Tạm dừng** che đề), **🗣️ Mẹo nói kiểu Mỹ**, kho **Ôn câu sai**, thống kê độ phủ & sao lưu **Export / Import JSON** trong `localStorage`.
- Thuần nhẹ, **không âm thanh / TTS**, không cần build step hay backend.

---

## 📁 Cấu trúc thư mục

```text
EnglishGrammar/
├── index.html                  # Giao diện chính (ES module entry, đường dẫn tương đối ./)
├── .nojekyll                   # Tắt Jekyll khi triển khai trên GitHub Pages
├── start.sh                    # Khởi chạy máy chủ cục bộ python3 (cổng 8080)
├── README.md                   # Tài liệu hướng dẫn này
├── css/
│   └── style.css               # Giao diện responsive (Royal Navy #031383 + Sunny Gold #FFD700)
├── js/
│   ├── storage.js              # Lưu cài đặt, tiến độ seen/wrong/topicStats, lịch sử & Export/Import JSON
│   ├── db-loader.js            # Lazy-load ./data/manifest.json & các tệp JSON với cache bộ nhớ
│   ├── quiz-engine.js          # Phân bổ quota, lọc độ khó/ngữ cảnh/hội thoại, chống trùng pattern/concept
│   ├── grader.js               # Chuẩn hóa văn bản, viết tắt, Anh–Mỹ & chấm điểm 4 dạng bài
│   ├── renderer.js             # Render DOM an toàn (escapeHtml, DocumentFragment, không inline onclick)
│   └── app.js                  # Điều phối UI, event delegation, đồng hồ, Focus mode & modal
├── data/
│   ├── manifest.json           # Chỉ mục tổng hợp (tự sinh bằng scripts/build_manifest.py)
│   ├── schema.json             # JSON Schema v2 kiểm chuẩn dữ liệu
│   ├── curated/                # Dữ liệu chuẩn hóa ban đầu (nguồn tham khảo)
│   └── topics/
│       └── <topic_id>/
│           ├── mc.json         # Trắc nghiệm (100 -> 500 câu)
│           ├── order.json      # Sắp xếp câu (100 -> 500 câu)
│           ├── fill.json       # Điền từ (100 -> 500 câu)
│           └── error.json      # Tìm lỗi sai (100 -> 500 câu)
├── scripts/
│   ├── validate_db.py          # Kiểm tra schema, trùng lặp, chéo mode, thống kê tiến độ
│   └── build_manifest.py       # Tạo lại data/manifest.json sau khi thêm/sửa câu hỏi
└── docs/
    └── AUTHORING_GUIDE.md      # Quy chuẩn biên soạn câu hỏi chi tiết
```

---

## 💻 Chạy trên máy tính (Local)

> ⚠️ **Lưu ý:** Không mở trực tiếp `index.html` bằng giao thức `file://` vì trình duyệt sẽ chặn `fetch()` JSON và ES Modules.

### Cách 1: Dùng `./start.sh` (macOS / Linux / Git Bash)

```bash
cd EnglishGrammar
./start.sh
```

Sau đó mở trình duyệt tại: **`http://localhost:8080`**

*(Có thể đổi cổng bằng biến môi trường: `PORT=9000 ./start.sh`)*

### Cách 2: Chạy trực tiếp Python

```bash
cd EnglishGrammar
python3 -m http.server 8080 --bind 127.0.0.1
```

### Cách 3: VS Code Live Server

Mở thư mục `EnglishGrammar/` trong VS Code, cài extension **Live Server**, rồi nhấn **Go Live** ở thanh trạng thái bên dưới.

---

## 🌐 Triển khai lên GitHub Pages

Mọi đường dẫn trong ứng dụng đều dùng đường dẫn tương đối (`./css/style.css`, `./js/app.js`, `./data/manifest.json`) và có sẵn tệp `.nojekyll`, nên chạy mượt cả ở root repo lẫn thư mục con:

1. Đẩy mã nguồn lên GitHub repository của bạn (ví dụ nhánh `main`).
2. Vào **Settings → Pages** trên GitHub.
3. Ở mục **Build and deployment → Source**, chọn **Deploy from a branch** → chọn nhánh `main` và thư mục `/ (root)`.
4. Nhấn **Save** và chờ 1–2 phút.
5. Truy cập:
   - Nếu repo chứa trực tiếp `index.html`: `https://<username>.github.io/<repo>/`
   - Nếu `EnglishGrammar/` là thư mục con: `https://<username>.github.io/<repo>/EnglishGrammar/`

---

## ✍️ Hướng dẫn thêm / sửa câu hỏi (mở rộng lên 500 câu / thể loại)

> Đọc kỹ [docs/AUTHORING_GUIDE.md](./docs/AUTHORING_GUIDE.md) trước khi biên soạn. Mọi câu hỏi phải **biên soạn thủ công** (không dùng script sinh hàng loạt), dùng tiếng Anh Mỹ tự nhiên, và khớp với [data/schema.json](./data/schema.json).

### Bước 1: Mở đúng tệp JSON

Chọn chủ đề và thể loại tại `data/topics/<topic_id>/<mode>.json` (ví dụ `data/topics/present_simple/mc.json`) và thêm phần tử mới vào cuối mảng `"items"`.

- Đặt `"id"` tăng dần theo tiền tố chủ đề: `<prefix>_<mode>_0101`, `0102`, ..., `0500`.
- Đặt `"source": "manual"` (hoặc `"authored"`).
- Dùng 1 trong 10 `"context"` hợp lệ (`daily_life`, `family_friends`, `food_cafe`, `work_online`, `study_campus`, `travel_airport`, `shopping`, `health_sports`, `weather_weekend`, `entertainment`).
- Dùng `"difficulty"`: `"easy"` (A1), `"medium"` (A2), hoặc `"hard"` (B1).
- Hội thoại ngắn trong `mc` & `fill` dùng định dạng `"A: ...\nB: ..."`.
- Dạng `error` bắt buộc chứa đủ 4 thẻ `[A:...]`, `[B:...]`, `[C:...]`, `[D:...]` đúng thứ tự từ trái sang phải, kèm `"correction"` và `"correctedSentence"`.
- Chủ đề `word_type` dạng `mc` bắt buộc có `"optHints"` gồm 4 nhãn từ loại tương ứng với `"opts"`.
- Có thể thêm `"tip"` (mẹo nói/phát âm kiểu Mỹ bằng tiếng Việt) và `"altAnswers"` (các đáp án tương đương hợp lệ cho `order`/`fill`).

### Bước 2: Kiểm tra chuẩn dữ liệu (`validate_db.py`)

```bash
cd EnglishGrammar

# Kiểm tra toàn bộ 56 tệp ở chế độ nghiêm ngặt + báo cáo chi tiết
python3 scripts/validate_db.py --all --strict --report

# Xem tiến độ mở rộng hướng tới 500 câu / mode (28.000 câu)
python3 scripts/validate_db.py --progress
```

Hãy sửa hết mọi lỗi/cảnh báo trước khi cập nhật manifest.

### Bước 3: Cập nhật lại `data/manifest.json` (`build_manifest.py`)

```bash
python3 scripts/build_manifest.py --require-all
```

Lệnh này sẽ tự động cập nhật số lượng câu, phân bổ độ khó/ngữ cảnh/hội thoại và dấu thời gian `updatedAt` (giúp trình duyệt tự động bỏ cache cũ nhờ tham số `?v=...`). Giao diện web sẽ tự nhận số câu mới ngay khi tải lại trang mà **không cần sửa bất kỳ dòng JS/HTML nào**.
