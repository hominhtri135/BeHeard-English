# Hướng Dẫn Thêm Dự Án Con Độc Lập Mới

Mỗi ứng dụng học tập trong `BeHeard-English` là một **thư mục con độc lập**. Nhờ portal root đọc danh bạ từ [`projects.json`](../projects.json), bạn có thể thêm ứng dụng mới **mà không cần sửa `index.html` ở root**.

---

## Bước 1: Đặt Tên Thư Mục Con

- Dùng **`PascalCase` rõ nghĩa, không dấu, không khoảng trắng**:
  - Đúng: `EnglishGrammar/`, `VocabularyBuilder/`, `ListeningLab/`, `SpeakingShadowing/`
  - Tránh: `app2/`, `english-vocab/`, `new project/`
- Tên thư mục đồng thời là subpath công khai trên GitHub Pages:
  `https://hominhtri135.github.io/BeHeard-English/<SubProject>/`.

---

## Bước 2: Khởi Tạo Cấu Trúc Tối Thiểu

Tạo toàn bộ tài nguyên bên trong `<SubProject>/` (không phụ thuộc CSS/JS của thư mục con khác). Khi ở trong monorepo, app con **dùng chung `.nojekyll` và `./start.sh` ở root** (chỉ cần tạo riêng nếu sau này tách app con thành repository độc lập):

```text
<SubProject>/
├── index.html              # Điểm vào chính (anti-flash theme script + đường dẫn ./)
├── AGENTS.md               # Router luật cục bộ (<= 60 dòng), kế thừa ../AGENTS.md
├── README.md               # Hướng dẫn người dùng & biên tập viên
├── docs/
│   └── ARCHITECTURE.md     # Kiến trúc, hợp đồng module JS, bất biến cấm phá vỡ
├── css/
│   └── style.css           # Đồng bộ brand Be Heard + Light/Dark mode tokens
├── js/
│   ├── icons.js            # Inline Lucide SVG icon registry tự khép kín (không CDN)
│   ├── storage.js          # Namespace riêng: beheard_<project>_v1_*
│   └── app.js              # ES module entry (event delegation, zero inline on*=)
├── data/                   # THUẦN RUNTIME — chỉ chứa JSON trình duyệt fetch()
│   ├── manifest.json       # Chỉ mục lazy-load (tự sinh bằng script)
│   └── topics/             # Các gói dữ liệu JSON con
└── scripts/
    ├── validate_db.py      # Kiểm định kỹ thuật & rule schema thuần Python (CẤM sinh dữ liệu!)
    ├── build_manifest.py   # Rebuild data/manifest.json
    └── test_engine.mjs     # Unit test Node.js cho logic thuần
```

---

## Bước 3: Tuân Thủ Quy Chuẩn Cốt Lõi & Giao Diện Thống Nhất

1. **Nút quay về portal root:** Thêm liên kết tinh gọn trên header của `<SubProject>/index.html`:
   ```html
   <a href="../" class="hdr-btn hdr-btn-home">Trang chủ</a>
   ```
   *(Phải dùng `href="../"`, **không** dùng `href="/"` để chạy đúng dưới subpath `/BeHeard-English/`; đi kèm icon mũi tên SVG inline từ `js/icons.js`.)*
2. **Inline Lucide SVG & tránh lạm dụng emoji:** Dùng SVG nội tuyến tự khép kín, không phụ thuộc CDN icon ngoài.
3. **Light / Dark Mode:** Mặc định theo `prefers-color-scheme`, lưu vào `beheard_<project>_v1_theme`, có anti-flash inline `<script>` đặt `data-theme` ngay trong `<head>`.
4. **Câu chữ thân thiện người học:** Không hiển thị mục tiêu/phase biên soạn nội bộ hay thuật ngữ kỹ thuật (`./start.sh`, `Unseen-First`, `localStorage`, `Export/Import JSON`, `cục bộ trên trình duyệt`...) trên UI học viên.
5. **Namespace `localStorage` riêng:** `beheard_<project>_v1_<key>` (kèm sao lưu/khôi phục JSON validate chặt trước khi ghi đè).
6. **Banner `file://`:** Cảnh báo thân thiện, dễ hiểu cho người học nếu mở trực tiếp bằng `file://` (không tạo `offline-bundle.js`).
7. **Đường dẫn tương đối 100%:** `./css/...`, `./js/...`, `./data/...`, `../`.
8. **Tuân thủ đầy đủ** [`APP_DEVELOPMENT.md`](./APP_DEVELOPMENT.md) và [`ENGLISH_STANDARDS.md`](./ENGLISH_STANDARDS.md).

---

## Bước 4: Đăng Ký Vào `projects.json`

Mở [`projects.json`](../projects.json) ở root repo và thêm 1 object vào mảng `"projects"` (nếu cần nhóm mới, thêm vào mảng `"categories"`). Portal tự động hiển thị card, bộ lọc và tải live stats từ `manifest` (`cache: 'no-cache'`).

```json
{
  "id": "vocabulary-builder",
  "folder": "VocabularyBuilder",
  "name": "Vocabulary Builder",
  "nameVi": "Từ Vựng & Cụm Động Từ Thực Chiến",
  "category": "vocabulary",
  "categoryLabel": "Từ vựng",
  "level": "A1–B1",
  "icon": "layers",
  "status": "active",
  "path": "./VocabularyBuilder/",
  "manifest": "./VocabularyBuilder/data/manifest.json",
  "description": "Hệ thống từ vựng, cụm động từ và cách kết hợp từ ứng dụng cao cho giao tiếp hằng ngày, công sở và du lịch.",
  "highlights": [
    "Chuẩn tiếng Anh Mỹ giao tiếp tự nhiên",
    "Hội thoại ngắn A/B sát đời sống",
    "Tự động ưu tiên từ mới chưa học",
    "Mẹo phát âm & giải thích tiếng Việt"
  ],
  "fallbackStats": {
    "totalQuestions": 600,
    "topics": 12,
    "modes": 3
  },
  "accentColor": "#16a34a"
}
```

### Ý Nghĩa Các Trường Chính

- `id`: định danh duy nhất dạng `kebab-case`.
- `folder`: tên thư mục thật viết `PascalCase`.
- `icon`: **icon key Lucide** hợp lệ đã đăng ký trong helper inline SVG của root `index.html`: `"book-open"`, `"mic"`, `"layers"`, `"headphones"`, `"graduation-cap"` *(không dùng emoji)*.
- `status`: `"active"` (hiển thị card bấm được & nút mở ứng dụng) hoặc `"planned"` (hiển thị ở khu vực *Sắp ra mắt*, không phải link hỏng).
- `path`: đường dẫn tương đối có dấu `/` cuối (VD `"./VocabularyBuilder/"`).
- `manifest`: đường dẫn tương đối tới file `manifest.json` của app con để portal nạp live stats (`totalQuestions`, `topics.length`, `modes.length`, `updatedAt`).
- `fallbackStats`: chỉ giữ `{ totalQuestions, topics, modes }` làm số liệu dự phòng khi không fetch được `manifest` *(đã bỏ `phase1Target` và `longTermTarget` để không lộ chỉ số biên soạn nội bộ trên UI)*.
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
1. `http://localhost:8080/` hiển thị card `<NewProject>` đúng màu, icon Lucide, lọc danh mục hoạt động, live stats khớp `manifest.json`.
2. Bấm mở `http://localhost:8080/<NewProject>/` — `0` lỗi 404/console, mọi asset tải bằng đường dẫn tương đối.
3. Bấm quay về `Trang chủ` → trỏ đúng `http://localhost:8080/`.
4. Kiểm tra cả **Light & Dark mode** và giao diện mobile **`390×844`** (`0px` tràn ngang).
5. Chạy đủ bộ kiểm thử của `<NewProject>` (validator `--strict`, manifest builder, unit test Node).
