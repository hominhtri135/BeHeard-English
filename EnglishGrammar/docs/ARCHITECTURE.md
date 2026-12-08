# Kiến Trúc & Hợp Đồng Kỹ Thuật — EnglishGrammar (`Grammar Master v3.3.0`)

Ứng dụng web tĩnh **Grammar Master** (Schema dữ liệu v2, phát hành **`v3.3.0`**, **40.000 câu — 100% hoàn thiện**) là dự án độc lập chính hướng tới `https://github.com/BeHeard-English/EnglishGrammar`, dùng HTML5 + CSS3 + ES Modules thuần, inline Lucide SVG, header độc lập 2 vùng (không liên kết `../` parent-hub), hệ thống chuyển động 60fps (`0` `transition: all`), Light/Dark mode lan tròn `startViewTransition()`, logo đầy đủ `./assets/logo.svg` tách biệt bộ favicon tab trình duyệt thuần vector PA 3, lazy-load JSON, canonical URL `https://beheard-english.github.io/EnglishGrammar/` và tương thích trực tiếp với subpath GitHub Pages (`/BeHeard-English/EnglishGrammar/`).

---

## 1. Sơ Đồ Kiến Trúc

```mermaid
flowchart TD
    HTML["index.html (Anti-Flash Theme & Layout + ES Module + file:// Banner)"] --> APP["js/app.js (Controller, Theme, Wizard & Event Delegation)"]
    APP --> STORAGE["js/storage.js (localStorage v2 + Theme + Backup JSON)"]
    APP --> LOADER["js/db-loader.js (Lazy Fetch + Memory Cache)"]
    APP --> ENGINE["js/quiz-engine.js (Pure Selection & Display Prep)"]
    APP --> GRADER["js/grader.js (Pure Normalization & Grading)"]
    APP --> ICONS["js/icons.js (Inline Lucide SVG Registry)"]
    APP --> RENDERER["js/renderer.js (XSS-Safe DOM + DocumentFragment)"]

    ENGINE --> STORAGE
    ENGINE --> LOADER
    GRADER --> LOADER
    RENDERER --> ENGINE
    RENDERER --> ICONS

    LOADER -->|"fetch no-cache"| MANIFEST["data/manifest.json"]
    LOADER -->|"fetch ?v=version-updatedAt"| TOPICS["data/topics/{topic}/{mode}.json"]

    BUILD["scripts/build_manifest.py"] -.->|"generates"| MANIFEST
    VALID["scripts/validate_db.py (Inlined Schema v2 + Ratios)"] -.->|"validates (read-only)"| TOPICS
    TEST["scripts/test_engine.mjs"] -.->|"30 Node unit tests (no DOM)"| STORAGE
    TEST -.-> LOADER
    TEST -.-> ENGINE
    TEST -.-> GRADER
```

> **Tách biệt thuần túy:** 4 module `storage.js`, `db-loader.js`, `quiz-engine.js`, `grader.js` **không phụ thuộc DOM**, import và chạy trực tiếp trên Node.js qua `node scripts/test_engine.mjs`.

---

## 2. Cấu Trúc Thư Mục Đầy Đủ

```text
EnglishGrammar/
├── index.html                  # Giao diện 2 view (setup-view 3-step single-DOM, test-view), anti-flash theme + data-setup-layout, CLS skeletons, sticky bar, modal
├── site.webmanifest            # PWA web manifest (đường dẫn tương đối ./assets/...)
├── AGENTS.md                   # Router luật cục bộ (<= 60 dòng)
├── README.md                   # Hướng dẫn cho người học & biên tập viên
├── assets/                     # Tách logo in-app đầy đủ (logo.svg) khỏi favicon PA 3 thuần vector (favicon.{svg,ico}, favicon-16x16.png, favicon-32x32.png) + PNG PWA 180/192/512 & og-cover.png
├── css/
│   └── style.css               # Royal Navy (#031383) + Sunny Gold (#FFD700), Light/Dark, motion tokens (0 transition: all), 390×844, safe-area-inset-*
├── js/
│   ├── icons.js                # Self-contained inline Lucide SVG icon registry (không CDN)
│   ├── storage.js              # Persistence layer, theme & sao lưu/khôi phục JSON v2
│   ├── db-loader.js            # Lazy-load manifest & topic pools + normalizeItem
│   ├── quiz-engine.js          # Quota, filter, Unseen-First LRU, anti-collision, shuffle
│   ├── grader.js               # Chuẩn hóa chuỗi, viết tắt, Anh–Mỹ & chấm 4 mode
│   ├── renderer.js             # Render DOM an toàn (escapeHtml, không inline on*=)
│   └── app.js                  # Entry controller (DOM state, theme toggle, timer, event delegation)
├── data/                       # THUẦN RUNTIME (~38M): chỉ gồm manifest.json + topics/
│   ├── manifest.json           # Chỉ mục tổng hợp (TỰ SINH — không sửa tay, 128K)
│   └── topics/<topic_id>/      # 80 file (20 chủ đề × 4 mode × 500 câu = 40.000 câu, 38M)
├── scripts/
│   ├── validate_db.py          # Kiểm định Schema v2 (inlined, thuần Python) & tỷ lệ (read-only)
│   ├── build_manifest.py       # Sinh lại data/manifest.json
│   └── test_engine.mjs         # 30 Node.js unit & full-bank integrity tests
└── docs/
    ├── ARCHITECTURE.md         # File này
    ├── DATA_WORKFLOW.md        # Hiện trạng 40.000 câu (100%), bảo trì, thêm chủ đề & CLI scripts
    └── AUTHORING_GUIDE.md      # Hiến pháp biên soạn tiếng Anh Mỹ & QA 2 lớp
```

*(Dọn gọn từ đợt phát hành `v3.0.0`: dùng chung `.nojekyll` và `./start.sh` ở root monorepo — chỉ tạo riêng khi tách app con thành repo độc lập; mọi rule của `data/schema.json` trước đây đã được gộp thẳng vào `scripts/validate_db.py`; thư mục snapshot `data/curated/` trước đây đã được dọn sau khi xác nhận toàn bộ `280` câu gốc được bảo tồn với `source: "curated"` tại `0001..0010` trong `data/topics/` và lịch sử Git `f37b271`.)*

---

## 3. Hợp Đồng 7 Module JavaScript (`js/`)

### 3.1. `js/storage.js` (Pure ES module)

- **`localStorage` keys (`STORAGE_KEYS`):**
  - `settings`: `'beheard_grammar_v2_settings'`
  - `progress`: `'beheard_grammar_v2_progress'` — cấu trúc `{ seen: { "<tag>:<type>": string[] }, wrong: { "<id>": { tag, type, count, lastAt } }, topicStats: { "<tag>": { correct, total } } }` (`seen` lưu theo thứ tự **LRU cũ nhất đứng đầu**).
  - `history`: `'beheard_grammar_v2_history'` — mảng tối đa `MAX_HISTORY = 50` bản ghi, mới nhất đứng đầu.
  - `theme`: `'beheard_grammar_v2_theme'` — `'light'` hoặc `'dark'` (khi chưa lưu, mặc định theo `prefers-color-scheme`).
  - Key thăm dò tạm: `'__beheard_storage_probe__'` (ghi rồi xóa ngay trong `resolveDefaultAdapter()`).
- **Named exports:**
  - Hằng số: `STORAGE_KEYS`, `BACKUP_VERSION` (`2`), `MAX_HISTORY` (`50`), `DEFAULT_SETTINGS` (mặc định **`setupLayout: 'auto'`** — giải quyết `'wizard'` tại `<= 600px` và `'full'` tại `> 600px` — **`viewMode: 'focus'`** và **`feedbackMode: 'instant'`**; giữ nguyên khóa lưu trữ **`showSpeakingTip`** để tương thích ngược, nhãn UI là **`"Mẹo phát âm & sử dụng"`**).
  - Helper / Factory: `cloneDefaultSettings()`, `createMemoryAdapter()`, `createStorage(adapter)`.
  - Hàm ủy quyền từ `defaultStorage`: `loadSettings`, `saveSettings`, `resetSettings`, `loadProgress`, `markSeen`, `recordGradingResults`, `resetSeen(topicIds, modeIds)`, `clearWrong(ids)`, `loadHistory`, `addHistory`, `loadTheme`, `saveTheme`, `clearTheme`, `clearAll`, `exportBackup`, `importBackup`.
  - *(Lưu ý: `saveProgress(progress)` nằm trên instance trả về bởi `createStorage()`, không re-export ở top-level.)*
- **Default export:** `defaultStorage`.
- **An toàn:** Tự fallback sang `createMemoryAdapter()` khi không có `localStorage` (Node.js / private mode / quota exceeded). `importBackup(rawJson)` kiểm tra chặt `version === 2`, `settings`, `progress.{seen,wrong,topicStats}`, `history` trước khi ghi đè.

### 3.2. `js/db-loader.js` (Pure ES module)

- **Named exports:**
  - `resolveAnswerIndex(answer)` — chuyển `'A'..'D'`, `0..3`, hoặc `'0'..'3'` thành chỉ số `0..3` (mặc định `0`).
  - `normalizeItem(raw, topicId, mode)` — chuẩn hóa item 4 mode (`mc`, `order`, `fill`, `error`), hỗ trợ cả legacy `order` dạng `q: "a / b / c"`.
  - `buildRelativeFileUrl(file, manifest)` — bỏ `./` hoặc `/` thừa ở đầu rồi trả về `./${cleanFile}?v=${version}-${updatedAt}`.
  - `createDbLoader(fetchImpl)` — trả về `{ loadManifest, loadPools, normalizeItem, clearCache, getCachedKeys }`.
  - Hàm ủy quyền từ `defaultLoader`: `loadManifest()`, `loadPools(manifest, topicIds, modeIds, onProgress)`, `clearCache()`.
- **Default export:** `defaultLoader`.
- **Chiến lược cache:** `loadManifest()` luôn fetch `'./data/manifest.json'` với `{ cache: 'no-cache' }`. `loadPools()` lưu cache `Map` theo key `"${topicId}:${mode}"` và trả về bản sao nông (`[...arr]`).

### 3.3. `js/quiz-engine.js` (Pure ES module)

- **Named exports:**
  - `MODE_ORDER` — `Object.freeze(['mc', 'order', 'fill', 'error'])`.
  - `shuffleArray(arr, rng = Math.random)` — Fisher–Yates không mutate mảng gốc.
  - `isMiniDialogue(item)` — phát hiện hội thoại 2 lượt `A: ...\nB: ...`.
  - `computeModeQuotas(config)` — chia số câu theo `countMode`: `'per_mode'` (clamp `0..200`) hoặc `'total'` (chia đều + dồn phần dư).
  - `allocateTopicQuotas({ topicIds, availableByTopic, quota, strategy, topicStats, rng })` — hỗ trợ 3 chiến lược `'balanced'`, `'random'`, `'weak_first'`.
  - `buildQuiz({ pools, config, progress, rng })` — trả về `{ items, warnings, cycledKeys, requestedTotal, actualTotal, modeQuotas }`.
- **Tính năng cốt lõi:** Chọn không giới hạn số chủ đề (`1..20+`), lọc `difficulties`, `selectedContexts`, `dialogueFilter` (`'all' | 'single' | 'dialogue'`), ưu tiên `poolStrategy` (`'unseen_first' | 'mistakes_only' | 'all'`), chống trùng `patternId`/`conceptId` 3 tầng, xoay vòng cũ nhất trước (`cycledKeys`), hỗ trợ `layoutMode` (`'grouped' | 'mixed'`), `sortByDifficulty`, `capitalizeOrderHint` (chỉ viết hoa **1** chip khớp từ đầu tiên của `a`).

### 3.4. `js/grader.js` (Pure ES module)

- **Named exports:**
  - `normalizeText(str, { keepApostrophe = false })` — chuẩn hóa nháy cong `’‘ʼ\`` → `'`, ngoặc kép cong, dấu gạch ngang, lowercase, bỏ dấu câu (giữ `'` cuối từ khi `keepApostrophe: true`).
  - `expandContractions(str)` — mở rộng viết tắt rõ nghĩa (`won't`, `shan't`, `can't`, `can not`, `*n't`, `*'ll`, `*'re`, `*'ve`, `i'm`).
  - `normalizeUkUs(str)` — ánh xạ các cặp Anh–Anh / Anh–Mỹ (`gotten↔got`, `travelled↔traveled`, `cancelled↔canceled`, `colour↔color`, `favourite↔favorite`, `further↔farther`, `cheque↔check`...).
  - `formatOrderTokens(tokens)` — ghép chip thành câu hiển thị sạch (không chèn dấu cách trước `?!.,;:`).
  - `gradeItem(item, userAnswer)` — chấm 1 câu theo `item.type`.
  - `gradeQuiz(items, answersMap)` — nhận plain object hoặc `Map`; trả về `{ score, correct, wrong, unanswered, total, percent, byTopic, byMode, results }`.

### 3.5. `js/icons.js` (Self-contained Inline Lucide SVG Registry)

- Cung cấp toàn bộ biểu tượng Lucide SVG nội tuyến (24×24 stroke) mà **không phụ thuộc CDN icon ngoài**, thay thế emoji trên giao diện người học.
- **Named exports:**
  - Bản đồ ánh xạ: `MODE_ICON_MAP` (4 dạng bài), `TOPIC_ICON_MAP` (20 icon phân biệt cho 20 chủ đề), `CATEGORY_ICON_MAP` (5 nhóm chủ đề).
  - Hàm render: `icon(name, options)`, `modeIcon(modeId, options)`, `topicIcon(topicId, options)`, `categoryIcon(categoryId, options)`.
  - DOM hydrator: `hydrateStaticIcons(root = document)` — điền SVG vào các placeholder `[data-icon]` trong `index.html`.

### 3.6. `js/renderer.js` (Browser DOM module)

- **Named exports:**
  - Hằng số: `MODE_META_VI`, `DIFF_META_VI`.
  - Tiện ích: `escapeHtml(value)`, `formatDuration(seconds)`, `formatNumber(n)`, `estimateTopicModePool(modeMeta, settings, progress, topicId, mode, totalContexts = 10)`, `computeTopicCoverage(topic, progress)`, `renderSplitPreviewHtml(enabledModes, modeQuotas)`, `topicMatchesLevel(topicLevel, levelFilter)`.
  - Setup renderers: `renderTopicsByCategory` (thẻ chủ đề tối giản `2` cột trên mobile / `3` cột desktop với checkbox `.topic-checkbox.sr-only` & badge CEFR góc phải trên, hỗ trợ accordion nhóm mobile `.cat-accordion-btn` & lọc trình độ `all`/`a1`/`a2`/`b1`), `renderModeCards` (checkbox `.mode-checkbox.sr-only`, lưới `2×2` xuống tới `360px`), `renderCountControls` (bộ tăng/giảm thống nhất `[−][input][+]` bước **`±5`** `.count-stepper` / `data-action="count-step"`, thay thế thanh trượt & chip chọn nhanh cũ), `renderContextPills`, `renderSummaryBar`.
  - Quiz / Review / Modal renderers: `buildQuestionCardElement` (hiển thị nhãn `"Mẹo phát âm & sử dụng"` từ `settings.showSpeakingTip`), `renderQuizContent`, `renderFocusNavigator`, `renderScorePanel`, `renderStatsModalBody` (modal dạng bottom-sheet 3 tab `topics` / `history` / `backup`).
- **Vệ sinh DOM & UI/UX:** Mọi văn bản từ JSON đi qua `escapeHtml()`; thẻ `[A:...]..[D:...]` ở `error` parse bằng regex thành `<button type="button" class="err-slot">` thoát chuỗi an toàn; xóa container bằng `container.textContent = ''` và gom chèn bằng `DocumentFragment`; sử dụng SVG từ `icons.js` và câu chữ thân thiện người học (không hiện thuật ngữ lập trình hay mục tiêu phase nội bộ).

### 3.7. `js/app.js` (Browser Entry Controller)

- **Không export** — tự gọi `init()` khi `DOMContentLoaded` (hoặc ngay lập tức nếu DOM đã sẵn sàng).
- Điều phối:
  - Single-page state (`view: 'setup' | 'test'`), `answers` (`Map`), `itemResults` (`Map`), `recordedIds` (`Set`), `seenIds` (`Set` — **`markSeen` lười (lazy)**: chỉ đánh dấu đã gặp cho các câu thực sự được trả lời hoặc chấm điểm, không đánh dấu sớm toàn bộ đề vừa mở).
  - **Light / Dark mode & theme reveal (`v3.3.0`):** đọc/ghi `beheard_grammar_v2_theme`, gắn `data-theme="light" | "dark"` lên `<html>`, đồng bộ `<meta name="theme-color">`, `aria-label` & `aria-pressed` trên nút chỉ biểu tượng `#theme-toggle-btn`, và phối hợp anti-flash inline `<script>` trong `index.html <head>`. Khi đổi theme, chạy hiệu ứng lan tròn `document.startViewTransition()` (`clipPath: circle(...)` `360ms` từ tâm `#theme-toggle-btn` trên `::view-transition-new(root)`), fallback sang class `html.is-theme-switching` (`270ms`), và bỏ qua animation khi `prefersReducedMotion()` bật.
  - **Tính giờ trừ thời gian tạm dừng:** đồng hồ (`none` / `total` / `per_question`) kèm lớp phủ `pause-overlay` che đề; `durationSec` chỉ cộng dồn mili-giây hoạt động khi **không** ở trạng thái tạm dừng.
  - **Bảo vệ thoát bài (exit guards):** xác nhận trước khi rời bài đang làm dở tại `exit-quiz` (`requestExitQuiz()`), `startMistakesPracticeNow()` và sự kiện `beforeunload` *(đã gỡ action `go-home` khi tách header độc lập)*.
  - **Điều phối UX mobile, wizard lai, in-place patching & chuyển động (`v3.3.0`):** chế độ thiết lập lai `setupLayout: 'auto'` (`wizard` `<= 600px` / `full` `> 600px`) trên **single-DOM 3 bước** (`#setup-stepper`, `data-wizard-step`, `data-setup-step="1..3"`, `data-step-dir="next|prev"`, tự mở `#advanced-panel` ở Bước 3) phối hợp inline anti-flash `data-setup-layout` trong `<head>`; **in-place DOM patching** (`syncTopicSelectionInPlace`, `syncModeSelectionInPlace`, `syncModeAvailInPlace`, `syncTopicFilterUi`, `patchExamOptionSelectionInPlace`) giữ nguyên node để CSS transition chạy mượt; đóng/mở CSS Grid `0fr → 1fr` + `inert` cho accordion nhóm & `#advanced-panel`; bật/tắt Compact Quiz Header qua `.is-in-quiz` (trên `document.body` & `appShell`); **race-safe open/close** cho modal/bottom-sheet/pause-overlay (`openModal`/`closeModal` hủy rAF/timer/listener qua `cancelModalPending`, `is-open`/`is-closing` + `inert`, giải phóng `modal-open` ngay khi bắt đầu đóng) và `#sticky-launch-bar` (`is-visible`/`is-hidden` + `inert`, theo dõi `#start-quiz-btn` bằng `IntersectionObserver` ở chế độ `full`); focus trap + điều hướng mũi tên cho 3 tab modal thống kê (`topics` / `history` / `backup`).
  - 5 preset (`quick`, `standard`, `comprehensive`, `mock_exam`, `mistakes`), `focus` ↔ `scroll` view (mặc định `focus`), `instant` ↔ `exam` (`"Chấm khi nộp bài"`) feedback (mặc định `instant`), lọc bài sau khi chấm (`all` / `wrong` / `correct` / `unanswered`), làm lại câu sai & tạo đề mới **không `location.reload()`**, toàn bộ qua event delegation `data-action`.

---

## 4. Chuẩn UI/UX Đã Áp Dụng (`v3.3.0`)

- **Header độc lập 2 vùng (`v3.3.0`):** Đã gỡ `a.hdr-btn-home`, `href="../"`, action `go-home` và `#bank-meta-badge` để `EnglishGrammar/` vận hành hoàn toàn độc lập (`https://github.com/BeHeard-English/EnglishGrammar`):
  - *Trái (`.brand-block`):* biểu tượng **không click** `./assets/logo.svg` (`68×68` trong `.brand-emblem`) + 3 dòng chữ (`BE HEARD ENGLISH`, `Grammar Master`, `Luyện tập ngữ pháp tiếng Anh`).
  - *Phải (`.header-actions`):* 3 nút gọn `Thống kê` (`.hdr-btn-stats`), `Ôn sai` kèm `#header-mistake-count` (`.hdr-btn-mistakes`) và nút đổi giao diện **chỉ biểu tượng (icon-only)** `#theme-toggle-btn` (`moon`/`sun`).
  - *Mobile & Compact Quiz:* xếp dọc 2 vùng có **đường kẻ mảnh (hairline divider)** trên mobile portrait; khi vào bài thi (`.is-in-quiz`), thu gọn thành 1 hàng mảnh cao **`54–56px`**.
- **Hệ thống chuyển động & vi tương tác 60fps (`v3.3.0`):**
  - Token chuyển động tại `:root` (`--ease-standard`, `--ease-out-expo`, `--ease-spring`, `--dur-fast: 140ms`, `--dur-med: 220ms`, `--dur-slow: 280ms`); **`0` `transition: all`** (chỉ transition thuộc tính tường minh như `transform`, `opacity`, `background-color`, `border-color`, `color`, `box-shadow`, `grid-template-rows`).
  - Đổi theme mượt bằng hiệu ứng lan tròn `document.startViewTransition()` từ tâm `#theme-toggle-btn` (`::view-transition-new(root)`) + fallback `html.is-theme-switching` (`260ms` CSS / `270ms` JS cleanup).
  - **In-place DOM patching** cho chọn chủ đề, dạng bài, accordion và đáp án `exam` (`syncTopicSelectionInPlace`, `syncModeSelectionInPlace`, `syncModeAvailInPlace`, `patchExamOptionSelectionInPlace`) để CSS transition chạy mà không mất định danh node DOM.
  - Đóng/mở mượt bằng **CSS Grid `0fr → 1fr` + `inert`** cho accordion nhóm chủ đề & `#advanced-panel`.
  - Trượt có hướng cho **Wizard** (`#setup-view[data-step-dir="next|prev"]`) và **Focus** (`.question-card.is-slide-next` / `.is-slide-prev`), kèm `triggerPopAnimation` (`is-pop`, `is-bumped`, `is-row-enter`, `is-chip-new`).
  - **Race-safe open + close** cho modal / bottom-sheet / pause-overlay (`openModal`/`closeModal` với `cancelModalPending`, `is-open`/`is-closing` + `inert`, giải phóng scroll lock ngay khi đóng) và `#sticky-launch-bar` (`is-visible`/`is-hidden` + `inert`).
  - Tôn trọng đầy đủ **`prefers-reduced-motion: reduce`** (cả CSS media query lẫn `prefersReducedMotion()` trong JS).
- **Tách biệt favicon tab trình duyệt PA 3 & logo in-app đầy đủ (`v3.3.0`):**
  - Toàn bộ icon giao diện dùng inline Lucide SVG từ `js/icons.js` (không CDN ngoài, tránh lạm dụng emoji).
  - Bảo toàn **`assets/logo.svg`** đầy đủ nhận diện `Be Heard` cho hiển thị trong app (`.brand-emblem-img`).
  - Tách riêng bộ **favicon tab trình duyệt PA 3 thuần vector** tối giản (`assets/favicon.svg`, `assets/favicon.ico`, `assets/favicon-16x16.png`, `assets/favicon-32x32.png` — 3 chấm màu `#558be5` / `#003fc0` / `#011083` + dải vàng đáy `#FFD700` trong khung bo góc viền `#031383`) giúp hiển thị sắc nét ở `16×16` / `32×32`.
  - Giữ nguyên bộ PWA/OG `assets/apple-touch-icon.png`, `assets/icon-192.png`, `assets/icon-512.png`, `assets/og-cover.png` + `site.webmanifest` (đường dẫn `./`; riêng `og:url`/`og:image`/`twitter:image` trỏ canonical HTTPS `https://beheard-english.github.io/EnglishGrammar/`).
- **Light / Dark Mode & Anti-Flash Layout:** Portal dùng `beheard_hub_v1_theme`, Grammar Master dùng `beheard_grammar_v2_theme`; mặc định theo `prefers-color-scheme`; inline `<script>` trong `<head>` đồng thời gán `data-theme` và `data-setup-layout` (`wizard` `<= 600px` / `full` `> 600px`) chống chớp sáng/nhảy bố cục.
- **Thiết lập & làm bài gọn cho mobile (`360px–390×844`):**
  - **Mặc định học tập:** `setupLayout: 'auto'` (`wizard` `<= 600px` / `full` `> 600px`), `viewMode: 'focus'` + `feedbackMode: 'instant'`.
  - **Setup View (`single-DOM` 3 bước + chế độ `Đầy đủ`):**
    - *Bước 1 (Chủ đề):* Thẻ chủ đề tối giản **`2` cột mobile** (`3` cột desktop) với checkbox `.sr-only` và badge CEFR góc phải trên, accordion nhóm (`.cat-accordion-btn`), bộ lọc CEFR (`all`/`a1`/`a2`/`b1`).
    - *Bước 2 (Bài tập):* Thẻ dạng bài checkbox `.sr-only` lưới **`2×2` xuống tới `360px`**; bộ tăng/giảm số câu thống nhất **`[−][input][+]` (`±5`)** thay thế thanh trượt & chip cũ; đặt duy nhất 1 cặp `viewMode` / `feedbackMode` (nhãn `"Chấm khi nộp bài"` cho `exam`) — **loại bỏ trùng lặp** khỏi Nhóm D ở Bước 3 (`Trật tự câu & đáp án`).
    - *Bước 3 (Nâng cao):* Tự động bung `#advanced-panel` trong chế độ `wizard`; nhãn `"Mẹo phát âm & sử dụng"` giữ nguyên khóa lưu trữ `showSpeakingTip`.
    - Placeholder **CLS skeleton** tĩnh khi đang fetch `manifest.json` và **Sticky Bottom Bar** (`#sticky-launch-bar`) thích ứng theo từng bước wizard (`Chạy ngay` + `Tiếp theo →` / `← Trước | Nâng cao | Bắt đầu →`).
  - **Test View & Modal:** Compact Quiz Header (`.is-in-quiz`), modal thống kê **bottom-sheet 3 tab** (`topics` / `history` / `backup`) có **focus trap** & phím mũi tên, touch target `>= 44px`, `input`/`select` `font-size >= 16px`, `viewport-fit=cover` + `safe-area-inset-*`.
- **Câu chữ thân thiện người học:** Không hiển thị mục tiêu/phase biên soạn nội bộ, không dùng thuật ngữ lập trình (`./start.sh`, `Unseen-First`, `localStorage`, `Export/Import JSON`, `cục bộ trên trình duyệt`...) trên UI học viên; banner `file://` viết dễ hiểu cho người học.

---

## 5. Cấu Trúc `data/manifest.json`

Sinh tự động bởi `scripts/build_manifest.py` (**không sửa tay**).

- **10 khóa cấp cao nhất** (giữ nguyên toàn bộ key để tương thích `test_engine.mjs` và runtime): `schemaVersion` (`2`), `version` (`"3.3.0"`), `updatedAt` (`"2026-12-08"`), `phase1Target` (`50`), `targetPerMode` (`500`), `totalQuestions` (`40000`), `modes` (4), `categories` (5), `contexts` (10), `topics` (20).
  *(Lưu ý: `phase1Target`/`targetPerMode`/`targetCount` chỉ là metadata nội bộ trong `manifest.json`, **không** hiển thị lên UI học viên; còn `fallbackStats` ở `../projects.json` đã bỏ `phase1Target`/`longTermTarget`, chỉ giữ `{ totalQuestions, topics, modes }`.)*
- **Cảnh báo quan trọng về đường dẫn `file`:**
  ```json
  "modes": {
    "mc": {
      "file": "data/topics/present_simple/mc.json",
      "available": true,
      "count": 500,
      "phase1Target": 50,
      "targetCount": 500
    }
  }
  ```
  Trường `modes.<mode>.file` **ĐÃ bắt đầu bằng `"data/topics/..."`**. Khi dựng URL fetch, **CHỈ** thêm `./` (dùng `buildRelativeFileUrl()`), **KHÔNG** ghép thêm `./data/` (tránh lỗi `./data/data/topics/...` → 404).

---

## 6. Bất Biến Kỹ Thuật & Lưu Ý Đã Biết

### Bất biến bắt buộc giữ
- **`error` không bao giờ shuffle `opts`:** `prepareDisplayItem()` (`js/quiz-engine.js`) sao chép nguyên thứ tự `baseOpts` để nút A–D bên dưới luôn khớp vị trí `[A:]..[D:]` trong câu.
- **Bảo toàn `'s`, `'d` và sở hữu số nhiều `s'` trong `grader.js`:**
  - `expandContractions()` cố ý **không** mở rộng `'s` (tránh biến `Tom's` thành `Tom is`) và **không** mở rộng `'d` (mơ hồ giữa `had` và `would`).
  - `normalizeText(..., { keepApostrophe: true })` giữ dấu `'` cuối từ (`parents'`, `teachers'`) — bỏ dấu `'` sẽ bị chấm sai.
- **Chặn chia cho 0 (`total === 0 → 0%`):** Giữ đúng ở `grader.js`, `storage.js`, `renderer.js` để không bao giờ hiện `NaN%`.
- **Ẩn nhãn tránh lộ đáp án:** `DEFAULT_SETTINGS.showTopicTag` và `DEFAULT_SETTINGS.showContextTag` mặc định là `'after_grade'` (chỉ hiện sau khi chấm); `showWordTypeHints` mặc định `false` (`optHints` tự hiện sau khi chấm hoặc khi người học chủ động bật).
- **Header độc lập (không trỏ parent-hub `../`):** `EnglishGrammar/` là dự án độc lập hướng tới `https://github.com/BeHeard-English/EnglishGrammar`; không đặt `a.hdr-btn-home`, `href="../"`, action `go-home` hay `#bank-meta-badge` trên header.
- **Đồng bộ `optHints` khi shuffle `mc`:** Khi xáo trộn `opts`, `quiz-engine.js` áp dụng cùng hoán vị `perm` lên `optHints` thành `displayOptHints`.
- **Lọc hội thoại cho `order`/`error`:** Hai mode này luôn có `0` hội thoại A/B; khi `dialogueFilter === 'dialogue'`, `buildQuiz()` trả về `0` câu kèm cảnh báo rõ ràng.
- **`data/` thuần runtime & bảo toàn `curated`:** `data/` chỉ chứa `manifest.json` và `topics/`; 280 câu `source: "curated"` (`0001..0010` ở `mc`/`order` của 14 `LEGACY_TOPICS`) được bảo vệ bởi `validate_db.py`.

### Lưu ý kỹ thuật nhỏ đã biết (non-blocking)
- **Leading apostrophe (`js/grader.js:77`):** Regex `/(^|[\s(\["])'(?=[\p{L}\p{N}])/gu` cắt dấu `'` mở đầu từ nhằm loại bỏ dấu nháy đơn bọc kiểu `'stewardess'`. Hệ quả phụ: với `altAnswers` hiếm bắt đầu bằng `'` (VD `'ll pick up`), người dùng gõ thiếu `'` đầu vẫn được chấp nhận. Nếu sửa regex này, cần test kỹ cặp nháy đơn bọc lẫn `'s`/`s'` bằng `test_engine.mjs`.
- *(Đã xử lý: chuỗi toast preset `comprehensive` trong `js/app.js` và lịch sử trong `js/renderer.js` đều đã dùng số lượng chủ đề động `${allTopicIds.length}` / `${topics.length}` từ `manifest.topics`.)*

---

## 7. Bảng 20 Chủ Đề & Tiền Tố ID (Đủ 12 Thì Chuẩn + 8 Trọng Tâm)

| # | `topic.id` | Prefix | Tên tiếng Anh | Tên tiếng Việt | Category | Level | Nguồn gốc |
| :-: | --- | :-: | --- | --- | --- | :-: | :-: |
| 1 | `present_simple` | `ps` | Present Simple | Hiện tại đơn | `tenses` | A1 | Legacy (`20 curated`) |
| 2 | `past_simple` | `pas` | Past Simple | Quá khứ đơn | `tenses` | A1 | Legacy (`20 curated`) |
| 3 | `future_simple` | `fs` | Future Simple | Tương lai đơn | `tenses` | A1-A2 | Legacy (`20 curated`) |
| 4 | `present_cont` | `pc` | Present Continuous | Hiện tại tiếp diễn | `tenses` | A1 | Legacy (`20 curated`) |
| 5 | `past_cont` | `pac` | Past Continuous | Quá khứ tiếp diễn | `tenses` | A2 | 100% authored |
| 6 | `future_cont` | `fc` | Future Continuous | Tương lai tiếp diễn | `tenses` | B1 | 100% authored |
| 7 | `present_perf` | `pp` | Present Perfect | Hiện tại hoàn thành | `tenses` | A2 | Legacy (`20 curated`) |
| 8 | `past_perf` | `pap` | Past Perfect | Quá khứ hoàn thành | `tenses` | B1 | Legacy (`20 curated`) |
| 9 | `future_perf` | `fp` | Future Perfect | Tương lai hoàn thành | `tenses` | B1 | 100% authored |
| 10 | `present_perf_cont` | `ppc` | Present Perfect Continuous | Hiện tại hoàn thành tiếp diễn | `tenses` | B1 | 100% authored |
| 11 | `past_perf_cont` | `papc` | Past Perfect Continuous | Quá khứ hoàn thành tiếp diễn | `tenses` | B1 | 100% authored |
| 12 | `future_perf_cont` | `fpc` | Future Perfect Continuous | Tương lai hoàn thành tiếp diễn | `tenses` | B1 | 100% authored |
| 13 | `cond_3` | `c3` | Conditional Type 3 | Câu điều kiện loại 3 | `clauses` | B1 | Legacy (`20 curated`) |
| 14 | `wish` | `wsh` | Wish Sentences | Câu ước với Wish | `clauses` | A2-B1 | Legacy (`20 curated`) |
| 15 | `passive` | `pasv` | Passive Voice | Câu bị động | `structures` | A2-B1 | Legacy (`20 curated`) |
| 16 | `modal_verbs` | `mod` | Modal Verbs | Động từ khuyết thiếu | `structures` | A1-A2 | Legacy (`20 curated`) |
| 17 | `comp_adj` | `cmp` | Comparative Adjectives | So sánh hơn | `modifiers` | A1-A2 | Legacy (`20 curated`) |
| 18 | `sup_adj` | `sup` | Superlative Adjectives | So sánh nhất | `modifiers` | A1-A2 | Legacy (`20 curated`) |
| 19 | `possessive` | `pos` | Possessive Case | Sở hữu cách & Đại từ sở hữu | `modifiers` | A1 | Legacy (`20 curated`) |
| 20 | `word_type` | `wt` | Word Type | Từ loại | `vocabulary` | A2-B1 | Legacy (`20 curated`) |

*(Mỗi chủ đề gồm đúng `4` file `mc.json`, `order.json`, `fill.json`, `error.json` × `500` câu = `2.000` câu; tổng toàn ngân hàng `20 × 2.000 = 40.000` câu.)*
