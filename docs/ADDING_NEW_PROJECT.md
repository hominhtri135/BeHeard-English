# Hướng Dẫn Thêm Dự Án Con Độc Lập Mới

Mỗi ứng dụng học tập trong `BeHeard-English` là một **thư mục con độc lập**. Nhờ portal root đọc danh bạ từ [`projects.json`](../projects.json), bạn có thể thêm ứng dụng mới **mà không cần sửa `index.html` ở root**.

---

## Bước 1: Đặt Tên Thư Mục Con

- Dùng **`PascalCase` rõ nghĩa, không dấu, không khoảng trắng**:
  - Đúng: `EnglishGrammar/`, `EnglishVocab/`, `EnglishListening/`, `SpeakingShadowing/`
  - Tránh: `app2/`, `english-vocab/`, `new project/`
- Tên thư mục đồng thời là subpath công khai trên GitHub Pages:
  `https://hominhtri135.github.io/BeHeard-English/<SubProject>/`.

---

## Bước 2: Khởi Tạo Cấu Trúc Tối Thiểu

Tạo toàn bộ tài nguyên bên trong `<SubProject>/` (không phụ thuộc CSS/JS của thư mục con khác):

```text
<SubProject>/
├── index.html              # Điểm vào chính (chỉ dùng đường dẫn tương đối ./)
├── AGENTS.md               # Router luật cục bộ (<= 60 dòng), kế thừa ../AGENTS.md
├── README.md               # Hướng dẫn người dùng & biên tập viên
├── start.sh                # Chạy HTTP server cục bộ (chmod +x)
├── .nojekyll               # (Khuyến nghị) giúp tách repo độc lập khi cần
├── docs/
│   └── ARCHITECTURE.md     # Kiến trúc, hợp đồng module JS, bất biến cấm phá vỡ
├── css/
│   └── style.css           # Đồng bộ brand Be Heard (#031383, #FFD700, #f0f7ff)
├── js/
│   ├── storage.js          # Namespace riêng: beheard_<project>_v1_*
│   └── app.js              # ES module entry (event delegation, zero inline on*=)
├── data/
│   ├── manifest.json       # Chỉ mục lazy-load (tự sinh bằng script)
│   └── schema.json         # JSON Schema kiểm chuẩn dữ liệu
└── scripts/
    ├── validate_db.py      # Chỉ kiểm định kỹ thuật — CẤM sinh dữ liệu!
    ├── build_manifest.py   # Rebuild data/manifest.json
    └── test_engine.mjs     # Unit test Node.js cho logic thuần
```

---

## Bước 3: Tuân Thủ Quy Chuẩn Cốt Lõi & Nút Quay Về Trang Chủ

1. **Nút quay về portal root:** Thêm liên kết tinh gọn trên header của `<SubProject>/index.html`:
   ```html
   <a href="../" class="hdr-btn hdr-btn-home">← Trang chủ</a>
   ```
   *(Phải dùng `href="../"`, **không** dùng `href="/"` để chạy đúng dưới subpath `/BeHeard-English/`.)*
2. **Namespace `localStorage` riêng:** `beheard_<project>_v1_<key>` (kèm Export/Import backup JSON).
3. **Banner `file://`:** Cảnh báo thân thiện nếu mở trực tiếp bằng `file://` (không tạo `offline-bundle.js`).
4. **Đường dẫn tương đối 100%:** `./css/...`, `./js/...`, `./data/...`, `../`.
5. **Tuân thủ đầy đủ** [`APP_DEVELOPMENT.md`](./APP_DEVELOPMENT.md) và [`ENGLISH_STANDARDS.md`](./ENGLISH_STANDARDS.md).

---

## Bước 4: Đăng Ký Vào `projects.json`

Mở [`projects.json`](../projects.json) ở root repo và thêm 1 object vào mảng `"projects"` (nếu cần nhóm mới, thêm vào mảng `"categories"`). Portal tự động hiển thị card, bộ lọc và tải live stats từ `manifest` (`cache: 'no-cache'`).

```json
{
  "id": "english-vocab",
  "folder": "EnglishVocab",
  "name": "Vocabulary Builder",
  "nameVi": "Luyện Từ Vựng Giao Tiếp Mỹ",
  "category": "vocabulary",
  "categoryLabel": "Từ vựng",
  "level": "A1–B1",
  "icon": "📚",
  "status": "active",
  "path": "./EnglishVocab/",
  "manifest": "./EnglishVocab/data/manifest.json",
  "description": "Luyện từ vựng, collocations và phrasal verbs giao tiếp kiểu Mỹ theo 10 ngữ cảnh thực tế, 100% biên soạn tay.",
  "highlights": [
    "100% biên soạn tay chuẩn Mỹ",
    "Ví dụ hội thoại A/B đời thực",
    "Chống lặp từ Unseen-First",
    "Mẹo phát âm & giải thích tiếng Việt"
  ],
  "fallbackStats": {
    "totalQuestions": 600,
    "topics": 12,
    "modes": 3,
    "phase1Target": 600,
    "longTermTarget": 6000
  },
  "accentColor": "#031383"
}
```

### Ý Nghĩa Các Trường Chính

- `id`: định danh duy nhất dạng `kebab-case`.
- `folder`: tên thư mục thật viết `PascalCase`.
- `status`: `"active"` (hiển thị card bấm được & nút *Mở ứng dụng →*) hoặc `"planned"` (hiển thị ở khu vực *Sắp ra mắt*, không phải link hỏng).
- `path`: đường dẫn tương đối có dấu `/` cuối (VD `"./EnglishVocab/"`).
- `manifest`: đường dẫn tương đối tới file `manifest.json` của app con để portal nạp live stats (`totalQuestions`, `topics.length`, `modes.length`, `updatedAt`, `targetPerMode`).
- `fallbackStats`: số liệu dự phòng hiển thị khi không fetch được `manifest` (VD lỗi mạng tạm thời hoặc mở qua `file://`).
- Kiểm tra cú pháp JSON sau khi sửa:
  ```bash
  python3 -m json.tool projects.json > /dev/null
  ```

---

## Bước 5: Cập Nhật Tài Liệu Root (Tối Giản)

Chỉ thêm **1 dòng** ở các bảng danh mục (không viết dài vào `AGENTS.md`):
1. [`AGENTS.md`](../AGENTS.md) — thêm 1 dòng vào *Bảng Định Tuyến Đọc Tài Liệu* và *Danh Mục Dự Án Con* (giữ tổng file `<= 85` dòng).
2. [`README.md`](../README.md) — cập nhật bảng *Danh Sách Ứng Dụng Con* và cây thư mục.
3. [`docs/README.md`](./README.md) — thêm mục con liệt kê các file docs của `<SubProject>/`.

---

## Bước 6: Kiểm Thử Dưới Subpath Local

```bash
# Chạy từ root repo BeHeard-English/
./start.sh
```

Mở trình duyệt và xác nhận:
1. `http://localhost:8080/` hiển thị card `<NewProject>` đúng màu, lọc danh mục hoạt động, live stats khớp `manifest.json`.
2. Bấm mở `http://localhost:8080/<NewProject>/` — `0` lỗi 404/console, mọi asset tải bằng đường dẫn tương đối.
3. Bấm `← Trang chủ` quay về đúng `http://localhost:8080/`.
4. Kiểm tra giao diện mobile **`390×844`** (`0px` tràn ngang).
5. Chạy đủ bộ kiểm thử của `<NewProject>` (validator `--strict`, manifest builder, unit test Node).
