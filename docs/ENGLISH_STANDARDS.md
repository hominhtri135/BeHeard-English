# Quy Chuẩn Nội Dung Tiếng Anh Mỹ — BeHeard-English

Tài liệu này là tiêu chuẩn ngôn ngữ dùng chung cho toàn bộ hệ sinh thái **Be Heard Speaking**. Khi biên soạn cho một dự án con cụ thể (như `EnglishGrammar`), đọc thêm tài liệu hướng dẫn chi tiết của dự án đó (VD [`EnglishGrammar/docs/AUTHORING_GUIDE.md`](../EnglishGrammar/docs/AUTHORING_GUIDE.md)).

---

## 1. Lệnh Cấm Tuyệt Đối: Không Sinh Dữ Liệu Bằng Script / Template

- **CẤM** viết hoặc chạy script (Python, JS, shell...) để sinh hàng loạt, hoán vị slot, điền template (Mad-Libs), hoặc dịch máy nội dung tiếng Anh.
- **Vì sao cấm?**
  - *Slot-machine trap:* tạo ra hàng chục câu lặp cấu trúc vô hồn (`"Tom plays soccer on Monday"` / `"Anna plays tennis on Tuesday"`).
  - *Đúng công thức nhưng phi tự nhiên:* câu đúng ngữ pháp sách giáo khoa nhưng không người Mỹ nào nói ngoài đời, thậm chí vô nghĩa về logic tình huống.
  - *Sai sắc thái Speaking:* mất ngữ cảnh hội thoại, mất tín hiệu thời gian khiến nhiều thì/đáp án cùng đúng.
- **100% nội dung học tập phải được biên soạn thủ công** như một giáo viên bản ngữ người Mỹ đang chuẩn bị giáo án thật.
- **Script chỉ được phép dùng** cho kiểm định kỹ thuật (`validate_db.py`) và tổng hợp metadata (`build_manifest.py`). Trong dữ liệu JSON, `source: "generated"` bị cấm tuyệt đối.

---

## 2. Đối Tượng Học Viên & Tỷ Lệ Độ Khó Chuẩn

- **Đối tượng mặc định:** Sinh viên đại học & người đi làm tại Việt Nam (giao tiếp công sở, họp online, du lịch, bạn bè quốc tế).
- **Khung trình độ:** **CEFR A1–B1** (trừ khi dự án con ghi rõ mở rộng B2).
- **Phân bổ độ khó mặc định:**
  - **45% `easy` (A1)** — tình huống quen thuộc, câu gọn, dấu hiệu rõ.
  - **40% `medium` (A2)** — ngữ cảnh mở rộng, có mệnh đề phụ hoặc bẫy phổ biến với người Việt.
  - **15% `hard` (B1)** — sắc thái tinh tế, câu phức, ngoại lệ thực tế hay gặp khi nói.

---

## 3. Văn Phong: Conversational American English

Viết những câu người Mỹ **thực sự nói thành tiếng** trong đời sống hiện đại — trên Zoom, ở quán cà phê, tại sân bay, với bạn cùng phòng hoặc đồng nghiệp.

- **Khuyến khích rút gọn chuẩn (standard contractions):**
  `I'm`, `you're`, `he's`, `she's`, `it's`, `we're`, `they're`, `don't`, `doesn't`, `didn't`, `won't`, `can't`, `couldn't`, `wouldn't`, `shouldn't`, `haven't`, `hasn't`, `hadn't`, `I've`, `I'd`, `I'll`, `isn't`, `aren't`, `wasn't`, `weren't`.
- **CẤM chữ lóng (`gonna`, `wanna`, `gotta`, `ain't`, `dunno`)** trong đề bài, lựa chọn hoặc đáp án chính. Có thể giải thích cách đọc lướt tự nhiên trong trường `tip` bằng tiếng Việt (VD: *"Khi nói nhanh, 'going to' thường đọc thành 'gonna', nhưng khi viết hãy dùng 'going to'."*).
- **Ký tự & mã hóa:**
  - Dùng **dấu nháy thẳng ASCII** `'` và `"` trong dữ liệu JSON (không dùng smart/curly quotes `’`, `‘`, `“`, `”` ở trường tiếng Anh).
  - Lưu UTF-8 trực tiếp, **không** dùng chuỗi escape `\uXXXX`.
  - **Không lẫn dấu tiếng Việt** trong các trường tiếng Anh. Cho phép từ mượn & địa danh **không dấu** tự nhiên (`pho`, `banh mi`, `ao dai`, `Hanoi`, `Da Nang`, `Hoi An`, `Saigon`, `Tet`, `Minh`, `Linh`).
  - Các trường tiếng Việt (`exp`, `trans`, `tip`) **bắt buộc** dùng đầy đủ dấu tiếng Việt chuẩn.

---

## 4. Bảng Thay Thế Từ Anh–Anh / Lỗi Thời → Anh–Mỹ Chuẩn

| Tránh dùng (Anh–Anh / Lỗi thời) | Dùng thay thế (Anh–Mỹ chuẩn) | Ghi chú ngữ cảnh |
| --- | --- | --- |
| `stewardess` | `flight attendant` | Lỗi thời & mang tính giới |
| `cinema` | `movie theater` | Hoặc *go to the movies* |
| `flat` (nhà ở) | `apartment` | `flat tire` (xẹp lốp) vẫn hợp lệ |
| `lift` (thang máy) | `elevator` | *give someone a ride* rõ hơn *give a lift* |
| `lorry` | `truck` | Từ Anh–Anh |
| `petrol` | `gas` | Dùng `gas station` |
| `rubbish` | `trash` / `garbage` | *take out the trash* |
| `crisps` | `chips` / `potato chips` | Và *chips* (UK) → `fries` |
| `trousers` | `pants` | Từ Anh–Anh |
| `trainers` (giày) | `sneakers` | Từ Anh–Anh |
| `queue` (hằng ngày) | `line` | *wait in line* |
| `autumn` | `fall` | Tự nhiên hơn trong giao tiếp Mỹ |
| `mobile phone` | `cell phone` / `phone` | Nói thường ngày chỉ cần `phone` |
| `holiday` (chuyến đi) | `vacation` | Giữ `holiday` cho dịp lễ (Tet, Christmas, Thanksgiving) |
| `in the team` | `on the team` | Giới từ chuẩn Anh–Mỹ |
| `match` (bóng đá/thể thao) | `game` | *watch the soccer game* (trừ tennis/boxing) |
| `have got` / `has got` (hoàn thành) | `gotten` (quá trình/đạt được) vs `got` | Phân biệt `gotten` (US) & `got` (sở hữu/UK) |
| `travelled` / `cancelled` / `colour` / `favourite` | `traveled` / `canceled` / `color` / `favorite` | Chính tả Mỹ nhất quán (grader vẫn chấp nhận biến thể UK ở bài điền từ) |

---

## 5. Ngữ Cảnh Speaking & Định Dạng Hội Thoại

- **Tỷ lệ định dạng (với dạng bài hỗ trợ hội thoại như `mc`, `fill`):** ~**70%** câu đơn đời thực + ~**30%** hội thoại ngắn 2 lượt `A: ...\nB: ...`.
- **10 mã bối cảnh giao tiếp chuẩn (`context`):**
  1. `daily_life` — Đời sống hằng ngày (commute, chores, apartment, neighbors)
  2. `family_friends` — Gia đình & Bạn bè (roommates, parents, catching up, Tet dinner)
  3. `food_cafe` — Ẩm thực & Quán cà phê (iced coffee, pho, banh mi, split the check)
  4. `work_online` — Công việc & Họp online (Zoom calls, deadlines, coworkers, slides)
  5. `study_campus` — Học tập & Giảng đường (exams, group projects, library, speaking class)
  6. `travel_airport` — Du lịch & Sân bay (boarding gate, flight attendant, Da Nang / Hoi An trip)
  7. `shopping` — Mua sắm & Giao dịch (grocery store, receipts, returning sneakers, sales)
  8. `health_sports` — Sức khỏe & Thể thao (gym, jogging, soccer, doctor visit, sleep)
  9. `weather_weekend` — Thời tiết & Cuối tuần (sudden rain, fall breeze, weekend trip)
  10. `entertainment` — Giải trí & Truyền thông (movie theater, podcasts, shows, concerts)
- Kết hợp tự nhiên **đời sống tại Mỹ** với **tình huống người Việt nói tiếng Anh với người nước ngoài** (dùng tên đa dạng, tránh lặp mãi *John/Mary*).

---

## 6. Chuẩn Giải Thích (`exp`), Dịch Nghĩa (`trans`) & Mẹo Nói (`tip`)

- **`exp` (Giải thích — tiếng Việt, 2–3 dòng):**
  1. Nêu ngữ cảnh nói thực tế & quy tắc ngữ pháp cốt lõi.
  2. Giải thích vì sao đáp án đúng khớp (và vì sao phương án nhiễu dễ nhầm lại sai).
  3. Chỉ rõ **bẫy người Việt hay mắc** (VD: thêm `to` sau modal, quên `-s/-es`, dịch "từ 3 năm" sang `since three years`).
- **`trans` (Dịch nghĩa — tiếng Việt):** Dịch tự nhiên như lời nói thật (không dịch từng từ kiểu máy). Với hội thoại, giữ đúng cấu trúc `A: ...\nB: ...`.
- **`tip` (*Mẹo nói kiểu Mỹ*, tùy chọn — bỏ hẳn key nếu không dùng, không để `""`):**
  - Chia sẻ mẹo phát âm, nối âm, trọng âm, cách dùng thực tế (VD *grab a coffee*, *split the check*, `l` câm trong *should*).
  - **Kiểm tra chính xác ký hiệu IPA** (âm Anh–Mỹ rhotic `/r/`, flap `/ɾ/`, schwa `/ə/`) — tránh viết sáo rỗng kiểu *"Hãy nhớ kỹ quy tắc này!"*.

---

## 7. Quy Tắc Biên Soạn Không Mơ Hồ (Single Unambiguous Answer)

- **Tránh 2 đáp án cùng đúng trong `mc`:**
  - `modal_verbs`: không đặt `should` cùng `ought to`, hoặc `must` cùng `have to` khi cả hai cùng hợp nghĩa.
  - `will` vs `be going to`: cung cấp tín hiệu rõ (quyết định tức thời/lời hứa → `will`; kế hoạch đã định sẵn/bằng chứng trước mắt → `going to`).
  - `present_perf` kiểu Mỹ: trong tiếng Mỹ, người bản ngữ hay dùng Past Simple với `just/already/yet` (*Did you eat yet?*); không đặt bẫy đối đầu mơ hồ trừ khi có mốc thời gian loại trừ rõ (`since`, `for`, `so far`, `ever`).
  - `wish`: không đặt `was` đối đầu `were` trong `mc` (trong giao tiếp Mỹ không trang trọng người ta nói cả hai) — dùng distractor khác và giải thích sắc thái `was`/`were` trong `tip`.
  - Tính từ so sánh 2 dạng (`quieter`/`more quiet`, `cleverer`/`more clever`, `simpler`/`more simple`): không đưa cả hai vào `opts`.
  - `word_type`: không rò rỉ nhãn từ loại bên trong `opts` (tách ra `optHints`); tránh ô trống mà cả danh từ ghép và tính từ đều hợp lệ.
- **Dạng `error` (tìm lỗi sai):**
  - **Đúng 1 lỗi duy nhất** trong cả câu (3 cụm còn lại và phần ngoài ngoặc phải hoàn toàn đúng ngữ pháp & tự nhiên).
  - Tránh **co-bracketing** hoặc xóa rỗng từ (khi thừa từ, gộp cả từ liền kề vào ngoặc, VD `[C:more faster]` → `correction: "faster"`).
- **Dạng `order` & `fill`:** Cung cấp đủ `altAnswers` cho mọi hoán vị hợp lệ (`If`-clause đảo vế, `X and Y`, trạng từ thời gian) và cặp rút gọn / viết đầy đủ (`doesn't go` ↔ `does not go`).

---

## 8. Quy Trình QA 2 Lớp Bắt Buộc

Mọi gói nội dung mới hoặc chỉnh sửa hàng loạt **phải vượt qua cả 2 lớp** trước khi build manifest / merge:

1. **Lớp 1 — Kiểm định kỹ thuật tự động (`--strict`):**
   - Chạy validator của dự án con (VD `PYTHONDONTWRITEBYTECODE=1 python3 scripts/validate_db.py --all --strict --min-count 500 --report`).
   - Bắt buộc thoát mã `0` (`0` errors; rà soát & xử lý sạch mọi warning về từ Anh–Anh, viết hoa, trùng câu, tỷ lệ).
2. **Lớp 2 — Đọc duyệt 100% theo vai trò giáo viên tiếng Anh Mỹ:**
   - Kiểm tra độ tự nhiên khi đọc to, tính duy nhất của đáp án, chất lượng distractor, chính tả Anh–Mỹ, sự vắng mặt của "mùi template", độ đầy đủ `altAnswers`, chất lượng `exp`/`trans`/`tip` & độ chính xác IPA.
   - Với đợt biên soạn lớn, có thể chia **từng sóng** bằng `/swarm` (tác giả tách riêng với reviewer QA).
