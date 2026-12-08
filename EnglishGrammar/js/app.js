/**
 * app.js — Main browser controller for Be Heard | Grammar Master.
 * Connects storage, lazy db-loader, quiz-engine, grader, icons, and renderer via event delegation.
 */

import {
  loadSettings,
  saveSettings,
  resetSettings,
  loadProgress,
  markSeen,
  recordGradingResults,
  resetSeen,
  loadHistory,
  addHistory,
  loadTheme,
  saveTheme,
  clearAll,
  exportBackup,
  importBackup,
} from './storage.js';
import { loadManifest, loadPools } from './db-loader.js';
import { buildQuiz, computeModeQuotas, MODE_ORDER } from './quiz-engine.js';
import { gradeItem, gradeQuiz } from './grader.js';
import { icon } from './icons.js';
import {
  escapeHtml,
  formatDuration,
  formatNumber,
  estimateTopicModePool,
  renderSplitPreviewHtml,
  renderTopicsByCategory,
  renderModeCards,
  renderCountControls,
  renderContextPills,
  renderSummaryBar,
  renderQuizContent,
  renderFocusNavigator,
  renderScorePanel,
  renderStatsModalBody,
  buildQuestionCardElement,
} from './renderer.js';

const THEME_META_COLOR = Object.freeze({
  light: '#031383',
  dark: '#070c1f',
});

const state = {
  manifest: null,
  topicMap: new Map(),
  contextMap: new Map(),
  settings: loadSettings(),
  progress: loadProgress(),
  history: loadHistory(),
  searchQuery: '',
  isLoadingQuiz: false,
  view: 'setup', // 'setup' | 'test'

  // Active quiz state
  quiz: null, // { items, warnings, cycledKeys, requestedTotal, actualTotal, modeQuotas }
  answers: new Map(), // qid -> number (mc/error) | number[] (order displayTokens indices) | string (fill)
  itemResults: new Map(), // qid -> gradeItem result (populated on instant check or final submit)
  recordedIds: new Set(), // qids already written to progress stats
  instantStreak: 0,
  isGraded: false,
  gradeSummary: null,
  reviewFilter: 'all',
  focusIndex: 0,
  startedAtMs: 0,
  elapsedSec: 0,

  // Timer state
  timerInterval: null,
  timerRemainingSec: 0,
  timerInitialSec: 0,
  isPaused: false,

  // Confirm modal callback
  confirmCallback: null,
};

const dom = {};

function cacheDom() {
  dom.appError = document.getElementById('app-load-error');
  dom.mistakeCountPill = document.getElementById('header-mistake-count');
  dom.headerMistakeBtn = document.getElementById('header-mistake-btn');
  dom.bankMetaBadge = document.getElementById('bank-meta-badge');
  dom.themeToggleBtn = document.getElementById('theme-toggle-btn');
  dom.themeToggleLabel = document.getElementById('theme-toggle-label');
  dom.themeColorMeta = document.querySelector('meta[name="theme-color"]');

  dom.setupView = document.getElementById('setup-view');
  dom.topicSearch = document.getElementById('topic-search');
  dom.topicsContainer = document.getElementById('topics-container');
  dom.modesContainer = document.getElementById('modes-container');
  dom.countControls = document.getElementById('count-controls');
  dom.contextPills = document.getElementById('context-pills');
  dom.summaryBar = document.getElementById('live-summary-bar');
  dom.startBtn = document.getElementById('start-quiz-btn');
  dom.loadingOverlay = document.getElementById('loading-indicator');
  dom.loadingText = document.getElementById('loading-text');
  dom.advToggleBtn = document.getElementById('adv-toggle-btn');
  dom.advPanel = document.getElementById('advanced-panel');

  dom.timerTotalWrap = document.getElementById('timer-total-wrap');
  dom.timerPerQWrap = document.getElementById('timer-perq-wrap');
  dom.timerAutoWrap = document.getElementById('timer-auto-wrap');
  dom.timerMinutesInput = document.getElementById('timer-minutes-input');
  dom.timerPerQInput = document.getElementById('timer-perq-input');
  dom.passScoreInput = document.getElementById('pass-score-input');
  dom.passScoreVal = document.getElementById('pass-score-val');

  dom.testView = document.getElementById('test-view');
  dom.hudProgressText = document.getElementById('hud-progress-text');
  dom.hudStreak = document.getElementById('hud-streak');
  dom.hudProgressBar = document.getElementById('hud-progress-bar');
  dom.hudTimer = document.getElementById('hud-timer');
  dom.hudTimerText = document.getElementById('hud-timer-text');
  dom.hudPauseBtn = document.getElementById('hud-pause-btn');
  dom.quizWarnings = document.getElementById('quiz-warnings');
  dom.scorePanel = document.getElementById('score-panel');
  dom.focusBarTop = document.getElementById('focus-bar-top');
  dom.focusBarBottom = document.getElementById('focus-bar-bottom');
  dom.focusNavGrid = document.getElementById('focus-nav-grid');
  dom.focusPrevBtn = document.getElementById('focus-prev-btn');
  dom.focusNextBtn = document.getElementById('focus-next-btn');
  dom.focusPosLabel = document.getElementById('focus-pos-label');
  dom.quizContent = document.getElementById('quiz-content');
  dom.submitWrap = document.getElementById('submit-wrap');
  dom.submitBtn = document.getElementById('submit-quiz-btn');
  dom.submitLabel = document.getElementById('submit-quiz-label');
  dom.pauseOverlay = document.getElementById('pause-overlay');

  dom.statsModal = document.getElementById('stats-modal');
  dom.statsModalBody = document.getElementById('stats-modal-body');
  dom.confirmModal = document.getElementById('confirm-modal');
  dom.confirmTitle = document.getElementById('confirm-title');
  dom.confirmMessage = document.getElementById('confirm-message');
  dom.confirmOkBtn = document.getElementById('confirm-ok-btn');
  dom.toastContainer = document.getElementById('toast-container');
}

/* ==================== THEME (LIGHT / DARK) ==================== */

function getSystemTheme() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore matchMedia errors
  }
  return 'light';
}

function getCurrentTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  return loadTheme() || getSystemTheme();
}

function applyTheme(theme) {
  const resolved = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', resolved);
  if (dom.themeColorMeta) {
    dom.themeColorMeta.setAttribute('content', THEME_META_COLOR[resolved]);
  }
  if (dom.themeToggleBtn) {
    const isDark = resolved === 'dark';
    dom.themeToggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    dom.themeToggleBtn.setAttribute(
      'aria-label',
      isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'
    );
    dom.themeToggleBtn.setAttribute(
      'title',
      isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'
    );
  }
  if (dom.themeToggleLabel) {
    dom.themeToggleLabel.textContent = resolved === 'dark' ? 'Sáng' : 'Tối';
  }
}

function initTheme() {
  const saved = loadTheme();
  applyTheme(saved || getSystemTheme());

  try {
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onSystemChange = (e) => {
        if (!loadTheme()) {
          applyTheme(e.matches ? 'dark' : 'light');
        }
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onSystemChange);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(onSystemChange);
      }
    }
  } catch {
    // Ignore unsupported listener APIs
  }
}

function toggleTheme() {
  const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
  saveTheme(next);
  applyTheme(next);
}

/* ==================== TOAST & MODALS ==================== */

const TOAST_ICONS = Object.freeze({
  info: 'info',
  success: 'check-circle-2',
  warn: 'alert-triangle',
  error: 'x-circle',
});

function showToast(message, type = 'info') {
  if (!dom.toastContainer) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', 'status');
  const iconName = TOAST_ICONS[type] || 'info';
  el.innerHTML = `${icon(iconName, { size: 16 })}<span>${escapeHtml(message)}</span>`;
  dom.toastContainer.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-visible'));
  window.setTimeout(() => {
    el.classList.remove('is-visible');
    window.setTimeout(() => el.remove(), 260);
  }, 3200);
}

function openConfirmModal({ title, message, okLabel = 'Xác nhận', danger = false, onConfirm }) {
  dom.confirmTitle.textContent = title;
  dom.confirmMessage.textContent = message;
  dom.confirmOkBtn.textContent = okLabel;
  dom.confirmOkBtn.classList.toggle('is-danger', Boolean(danger));
  state.confirmCallback = onConfirm;
  dom.confirmModal.classList.remove('hidden');
  dom.confirmOkBtn.focus();
}

function closeConfirmModal() {
  dom.confirmModal.classList.add('hidden');
  state.confirmCallback = null;
}

function openStatsModal() {
  state.progress = loadProgress();
  state.history = loadHistory();
  renderStatsModalBody(dom.statsModalBody, {
    manifest: state.manifest,
    progress: state.progress,
    history: state.history,
    topicMap: state.topicMap,
  });
  dom.statsModal.classList.remove('hidden');
}

function closeStatsModal() {
  dom.statsModal.classList.add('hidden');
}

/* ==================== HELPERS ==================== */

function updateSettings(patch) {
  state.settings = saveSettings(patch);
  renderSetup();
}

function isItemAnswered(item, rawAnswer) {
  if (!item) return false;
  if (item.type === 'mc' || item.type === 'error') {
    return typeof rawAnswer === 'number' && Number.isInteger(rawAnswer);
  }
  if (item.type === 'order') {
    return Array.isArray(rawAnswer) && rawAnswer.length > 0;
  }
  if (item.type === 'fill') {
    return typeof rawAnswer === 'string' && rawAnswer.trim().length > 0;
  }
  return false;
}

function answerForGrader(item, rawAnswer) {
  if (item.type === 'order') {
    if (!Array.isArray(rawAnswer)) return [];
    const tokens = item.displayTokens || item.tokens || [];
    return rawAnswer.map((idx) => tokens[idx]).filter((t) => typeof t === 'string');
  }
  return rawAnswer;
}

function computeSetupSummary() {
  const s = state.settings;
  const manifest = state.manifest;
  const selectedTopics = (s.selectedTopics || []).filter((id) => state.topicMap.has(id));
  const enabledModes = MODE_ORDER.filter((m) => (s.enabledModes || []).includes(m));
  const modeQuotas = computeModeQuotas(s);
  const plannedTotal = Object.values(modeQuotas).reduce((a, b) => a + b, 0);
  const totalContexts = Array.isArray(manifest?.contexts) ? manifest.contexts.length : 10;

  let estimatedPool = 0;
  let isApprox = false;
  let unseenRemaining = 0;
  const modeAvail = { mc: 0, order: 0, fill: 0, error: 0 };
  const warnings = [];

  for (const tid of selectedTopics) {
    const t = state.topicMap.get(tid);
    if (!t) continue;
    for (const m of enabledModes) {
      const modeMeta = t.modes?.[m];
      if (!modeMeta || modeMeta.available === false) continue;
      const est = estimateTopicModePool(modeMeta, s, state.progress, tid, m, totalContexts);
      modeAvail[m] = (modeAvail[m] || 0) + est.count;
      estimatedPool += est.count;
      if (est.isApprox) isApprox = true;

      const seenList = state.progress?.seen?.[`${tid}:${m}`] || [];
      unseenRemaining += Math.max(0, (Number(modeMeta.count) || 0) - seenList.length);
    }
  }

  let errorMsg = '';
  if (selectedTopics.length === 0) {
    errorMsg = 'Hãy chọn ít nhất 1 chủ đề ngữ pháp để bắt đầu.';
  } else if (enabledModes.length === 0) {
    errorMsg = 'Hãy chọn ít nhất 1 thể loại bài tập (Trắc nghiệm, Sắp xếp, Điền từ, Tìm lỗi).';
  } else if ((s.difficulties || []).length === 0) {
    errorMsg = 'Hãy chọn ít nhất 1 mức độ khó (Dễ / Vừa / Khó).';
  } else if (plannedTotal === 0) {
    errorMsg = 'Số lượng câu hỏi phải lớn hơn 0.';
  } else if (s.poolStrategy === 'mistakes_only' && estimatedPool === 0) {
    errorMsg = 'Không có câu sai nào thuộc các chủ đề & thể loại đã chọn.';
  } else if (estimatedPool === 0 && !isApprox) {
    errorMsg = 'Không có câu hỏi khả dụng với bộ lọc hiện tại (thử đổi bộ lọc Hội thoại hoặc Ngữ cảnh).';
  }

  if (
    s.dialogueFilter === 'dialogue' &&
    (enabledModes.includes('order') || enabledModes.includes('error'))
  ) {
    warnings.push('Bộ lọc "Hội thoại A/B" chỉ có ở Trắc nghiệm & Điền từ (Sắp xếp/Tìm lỗi sẽ trả về 0 câu).');
  }
  if (!errorMsg && estimatedPool > 0 && estimatedPool < plannedTotal) {
    warnings.push(
      `Số câu khả dụng (${isApprox ? '~' : ''}${formatNumber(estimatedPool)}) ít hơn dự kiến (${formatNumber(plannedTotal)}) — bài tập sẽ lấy tối đa có thể.`
    );
  }
  if (
    !errorMsg &&
    s.poolStrategy === 'unseen_first' &&
    unseenRemaining < plannedTotal &&
    estimatedPool >= plannedTotal
  ) {
    warnings.push('Một số nhóm sắp hết câu mới — bài tập sẽ tự xoay vòng câu cũ nhất.');
  }

  return {
    topicCount: selectedTopics.length,
    modeCount: enabledModes.length,
    modeQuotas,
    modeAvail,
    plannedTotal,
    estimatedPool,
    isApprox,
    unseenRemaining,
    errorMsg,
    warnings,
  };
}

/* ==================== RENDER SETUP ==================== */

function syncHeaderBadges() {
  const wrongCount = Object.keys(state.progress?.wrong || {}).length;
  if (dom.mistakeCountPill) {
    dom.mistakeCountPill.textContent = String(wrongCount);
    dom.mistakeCountPill.classList.toggle('is-zero', wrongCount === 0);
  }
  if (dom.bankMetaBadge && state.manifest) {
    const total = formatNumber(state.manifest.totalQuestions || 0);
    const topicCount = state.manifest.topics?.length || 0;
    const modeCount = Array.isArray(state.manifest.modes) ? state.manifest.modes.length : 4;
    dom.bankMetaBadge.textContent = `${total} câu hỏi · ${topicCount} chủ đề · ${modeCount} dạng bài`;
  }
}

function syncAdvancedControlStates() {
  const s = state.settings;

  // Segmented buttons / toggle pills
  document.querySelectorAll('[data-setting]').forEach((el) => {
    const key = el.getAttribute('data-setting');
    const val = el.getAttribute('data-value');
    if (el.tagName === 'INPUT' && el.type === 'checkbox') {
      el.checked = Boolean(s[key]);
    } else if (el.tagName === 'SELECT') {
      el.value = String(s[key] ?? '');
    } else if (val !== null) {
      el.classList.toggle('is-active', String(s[key]) === val);
      el.setAttribute('aria-pressed', String(s[key]) === val ? 'true' : 'false');
    }
  });

  // Difficulty pills
  const diffSet = new Set(s.difficulties || []);
  document.querySelectorAll('[data-action="toggle-diff"]').forEach((btn) => {
    const d = btn.getAttribute('data-diff');
    const active = diffSet.has(d);
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  // Count mode tabs
  document.querySelectorAll('[data-action="set-count-mode"]').forEach((btn) => {
    const active = btn.getAttribute('data-value') === s.countMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  // Timer conditional fields
  dom.timerTotalWrap?.classList.toggle('hidden', s.timerMode !== 'total');
  dom.timerPerQWrap?.classList.toggle('hidden', s.timerMode !== 'per_question');
  dom.timerAutoWrap?.classList.toggle('hidden', s.timerMode === 'none');
  if (dom.timerMinutesInput && document.activeElement !== dom.timerMinutesInput) {
    dom.timerMinutesInput.value = String(s.timerMinutes);
  }
  if (dom.timerPerQInput && document.activeElement !== dom.timerPerQInput) {
    dom.timerPerQInput.value = String(s.timerSecondsPerQ);
  }
  document.querySelectorAll('[data-action="set-timer-mins"]').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.getAttribute('data-mins')) === s.timerMinutes);
  });

  if (dom.passScoreInput && document.activeElement !== dom.passScoreInput) {
    dom.passScoreInput.value = String(s.passScore);
  }
  if (dom.passScoreVal) {
    dom.passScoreVal.textContent = `${s.passScore}%`;
  }
}

function renderSetup() {
  if (!state.manifest) return;
  syncHeaderBadges();

  renderTopicsByCategory(dom.topicsContainer, {
    manifest: state.manifest,
    settings: state.settings,
    progress: state.progress,
    searchQuery: state.searchQuery,
  });

  renderModeCards(dom.modesContainer, {
    settings: state.settings,
    manifest: state.manifest,
    progress: state.progress,
  });

  const summary = computeSetupSummary();

  renderCountControls(dom.countControls, {
    settings: state.settings,
    modeQuotas: summary.modeQuotas,
    modeAvail: summary.modeAvail,
  });

  renderContextPills(dom.contextPills, {
    manifest: state.manifest,
    settings: state.settings,
  });

  syncAdvancedControlStates();

  renderSummaryBar(dom.summaryBar, {
    summary,
    settings: state.settings,
  });

  if (dom.startBtn) {
    dom.startBtn.disabled = Boolean(summary.errorMsg) || state.isLoadingQuiz;
  }
}

/* ==================== PRESETS ==================== */

function applyPreset(presetName) {
  if (!state.manifest) return;
  const allTopicIds = state.manifest.topics.map((t) => t.id);
  const currentTopics =
    state.settings.selectedTopics.length > 0
      ? state.settings.selectedTopics
      : ['present_simple'];
  const currentModes =
    state.settings.enabledModes.length > 0 ? state.settings.enabledModes : ['mc', 'order'];

  if (presetName === 'quick') {
    updateSettings({
      selectedTopics: currentTopics,
      enabledModes: currentModes,
      countMode: 'total',
      totalCount: 10,
      poolStrategy: 'unseen_first',
      feedbackMode: 'instant',
      timerMode: 'none',
    });
    showToast('Đã áp dụng: Luyện nhanh (10 câu · chấm ngay).', 'success');
  } else if (presetName === 'standard') {
    updateSettings({
      selectedTopics: currentTopics,
      enabledModes: currentModes,
      countMode: 'total',
      totalCount: 20,
      poolStrategy: 'unseen_first',
      feedbackMode: 'exam',
      timerMode: 'none',
    });
    showToast('Đã áp dụng: Chuẩn (20 câu · nộp xong mới chấm).', 'success');
  } else if (presetName === 'comprehensive') {
    updateSettings({
      selectedTopics: allTopicIds,
      enabledModes: [...MODE_ORDER],
      countMode: 'per_mode',
      perModeCounts: { mc: 10, order: 10, fill: 10, error: 10 },
      topicDistribution: 'balanced',
      poolStrategy: 'unseen_first',
      feedbackMode: 'exam',
      timerMode: 'none',
    });
    showToast(`Đã áp dụng: Tổng ôn ${allTopicIds.length} chủ đề · 40 câu (10 câu/dạng).`, 'success');
  } else if (presetName === 'mock_exam') {
    updateSettings({
      selectedTopics: currentTopics,
      enabledModes: [...MODE_ORDER],
      countMode: 'total',
      totalCount: 30,
      poolStrategy: 'unseen_first',
      feedbackMode: 'exam',
      timerMode: 'total',
      timerMinutes: 15,
      autoSubmitOnTimeout: true,
      showTopicTag: 'after_grade',
      showContextTag: 'after_grade',
      showTranslationHint: false,
    });
    showToast('Đã áp dụng: Thi thử bấm giờ (30 câu / 15 phút).', 'success');
  } else if (presetName === 'mistakes') {
    const wrongEntries = Object.values(state.progress?.wrong || {});
    if (wrongEntries.length === 0) {
      showToast('Chưa có câu sai nào — hoàn thành 1 bài luyện tập trước nhé.', 'warn');
      return;
    }
    const wTopics = [...new Set(wrongEntries.map((e) => e.tag).filter((t) => state.topicMap.has(t)))];
    const wModes = MODE_ORDER.filter((m) => wrongEntries.some((e) => e.type === m));
    updateSettings({
      selectedTopics: wTopics.length > 0 ? wTopics : allTopicIds,
      enabledModes: wModes.length > 0 ? wModes : [...MODE_ORDER],
      countMode: 'total',
      totalCount: Math.max(1, Math.min(40, wrongEntries.length)),
      poolStrategy: 'mistakes_only',
      selectedContexts: [],
      difficulties: ['easy', 'medium', 'hard'],
      dialogueFilter: 'all',
      timerMode: 'none',
    });
    showToast(`Đã chọn ${wrongEntries.length} câu cần ôn lại.`, 'success');
  }
}

/* ==================== TIMER ==================== */

function stopTimer() {
  if (state.timerInterval !== null) {
    window.clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

function updateTimerDisplay() {
  if (!dom.hudTimer) return;
  const s = state.settings;
  dom.hudPauseBtn?.classList.toggle('hidden', state.isGraded);
  if (s.timerMode === 'none' || state.isGraded) {
    dom.hudTimer.classList.add('hidden');
    return;
  }
  dom.hudTimer.classList.remove('hidden');

  const rem = Math.max(0, state.timerRemainingSec);
  const suffix =
    s.timerMode === 'per_question' && s.viewMode === 'focus' ? ' / câu' : '';
  const text = `${formatDuration(rem)}${suffix}`;
  if (dom.hudTimerText) {
    dom.hudTimerText.textContent = text;
  } else {
    dom.hudTimer.innerHTML = `${icon('timer', { size: 15 })}<span>${escapeHtml(text)}</span>`;
  }

  const ratio = state.timerInitialSec > 0 ? rem / state.timerInitialSec : 1;
  const redThreshold = state.timerInitialSec <= 60 ? 10 : 30;
  dom.hudTimer.classList.toggle('is-danger', rem <= redThreshold);
  dom.hudTimer.classList.toggle('is-warn', rem > redThreshold && ratio < 0.2);
}

function startTimer(forNewQuestion = false) {
  stopTimer();
  const s = state.settings;
  if (s.timerMode === 'none' || state.isGraded) {
    updateTimerDisplay();
    return;
  }

  if (s.timerMode === 'total') {
    if (!forNewQuestion) {
      state.timerInitialSec = Math.max(1, s.timerMinutes) * 60;
      state.timerRemainingSec = state.timerInitialSec;
    }
  } else if (s.timerMode === 'per_question') {
    if (s.viewMode === 'focus') {
      state.timerInitialSec = Math.max(5, s.timerSecondsPerQ);
      state.timerRemainingSec = state.timerInitialSec;
    } else if (!forNewQuestion) {
      const n = state.quiz?.items?.length || 1;
      state.timerInitialSec = Math.max(5, s.timerSecondsPerQ) * n;
      state.timerRemainingSec = state.timerInitialSec;
    }
  }

  updateTimerDisplay();

  state.timerInterval = window.setInterval(() => {
    if (state.isPaused || state.isGraded) return;
    state.elapsedSec += 1;
    state.timerRemainingSec -= 1;
    updateTimerDisplay();

    if (state.timerRemainingSec <= 0) {
      handleTimeout();
    }
  }, 1000);
}

function handleTimeout() {
  const s = state.settings;
  if (s.timerMode === 'per_question' && s.viewMode === 'focus' && state.quiz) {
    const isLast = state.focusIndex >= state.quiz.items.length - 1;
    if (!isLast && s.autoSubmitOnTimeout) {
      showToast('Hết giờ câu này — chuyển sang câu tiếp theo.', 'warn');
      goToFocusIndex(state.focusIndex + 1);
      return;
    }
  }

  stopTimer();
  if (s.autoSubmitOnTimeout) {
    showToast('Hết thời gian! Bài làm đã được nộp tự động.', 'warn');
    finalizeQuiz();
  } else {
    showToast('Đã hết thời gian dự kiến — bạn vẫn có thể hoàn thành và nộp bài.', 'warn');
  }
}

function setPaused(paused) {
  if (state.view !== 'test' || state.isGraded) return;
  state.isPaused = paused;
  dom.pauseOverlay.classList.toggle('hidden', !paused);
  dom.quizContent.setAttribute('aria-hidden', paused ? 'true' : 'false');
  if (dom.hudPauseBtn) {
    dom.hudPauseBtn.innerHTML = paused
      ? `${icon('play', { size: 14 })}<span>Tiếp tục</span>`
      : `${icon('pause', { size: 14 })}<span>Tạm dừng</span>`;
  }
}

function updateStreakPill() {
  if (!dom.hudStreak) return;
  if (state.settings.feedbackMode === 'instant' && !state.isGraded && state.instantStreak >= 2) {
    dom.hudStreak.innerHTML = `${icon('flame', { size: 14 })}<span>${state.instantStreak} đúng liên tiếp</span>`;
    dom.hudStreak.classList.remove('hidden');
  } else {
    dom.hudStreak.classList.add('hidden');
    dom.hudStreak.textContent = '';
  }
}

/* ==================== QUIZ LIFECYCLE ==================== */

function setLoading(loading, text = 'Đang chuẩn bị bài tập...') {
  state.isLoadingQuiz = loading;
  dom.loadingOverlay?.classList.toggle('hidden', !loading);
  if (dom.loadingText) dom.loadingText.textContent = text;
  if (dom.startBtn) {
    dom.startBtn.disabled = loading || Boolean(computeSetupSummary().errorMsg);
  }
}

async function startQuizWithConfig(customConfig = null, customItems = null) {
  if (!state.manifest || state.isLoadingQuiz) return;
  const cfg = customConfig ? { ...state.settings, ...customConfig } : { ...state.settings };

  let built;
  if (Array.isArray(customItems)) {
    // Re-prepare exact items (e.g., "Làm lại câu sai") without extra fetches
    const tempPools = {};
    const topicSet = new Set();
    const modeSet = new Set();
    const counts = { mc: 0, order: 0, fill: 0, error: 0 };
    for (const rawItem of customItems) {
      const key = `${rawItem.tag}:${rawItem.type}`;
      if (!tempPools[key]) tempPools[key] = [];
      tempPools[key].push(rawItem);
      topicSet.add(rawItem.tag);
      modeSet.add(rawItem.type);
      counts[rawItem.type] = (counts[rawItem.type] || 0) + 1;
    }
    built = buildQuiz({
      pools: tempPools,
      config: {
        ...cfg,
        selectedTopics: [...topicSet],
        enabledModes: MODE_ORDER.filter((m) => modeSet.has(m)),
        countMode: 'per_mode',
        perModeCounts: counts,
        difficulties: ['easy', 'medium', 'hard'],
        selectedContexts: [],
        dialogueFilter: 'all',
        poolStrategy: 'all',
        topicDistribution: 'random',
      },
      progress: state.progress,
    });
  } else {
    const validTopics = (cfg.selectedTopics || []).filter((id) => state.topicMap.has(id));
    const validModes = MODE_ORDER.filter((m) => (cfg.enabledModes || []).includes(m));
    if (validTopics.length === 0 || validModes.length === 0) {
      showToast('Vui lòng chọn ít nhất 1 chủ đề và 1 thể loại bài tập.', 'error');
      return;
    }

    try {
      setLoading(true, 'Đang tải bài tập đã chọn...');
      const pools = await loadPools(state.manifest, validTopics, validModes, ({ loaded, total }) => {
        if (dom.loadingText) {
          dom.loadingText.textContent = `Đang tải kho bài tập (${loaded}/${total})...`;
        }
      });
      state.progress = loadProgress();
      built = buildQuiz({
        pools,
        config: { ...cfg, selectedTopics: validTopics, enabledModes: validModes },
        progress: state.progress,
      });
    } catch (err) {
      console.error(err);
      showToast('Không thể tải kho bài tập. Vui lòng kiểm tra kết nối và thử lại.', 'error');
      return;
    } finally {
      setLoading(false);
    }
  }

  if (!built || built.actualTotal === 0) {
    const firstWarn = built?.warnings?.[0] || 'Không có câu hỏi nào phù hợp với bộ lọc hiện tại.';
    showToast(firstWarn, 'warn');
    return;
  }

  // Record drawn items as seen immediately so unseen priority advances on repeat runs
  state.progress = markSeen(built.items);
  syncHeaderBadges();

  stopTimer();
  state.view = 'test';
  state.quiz = built;
  state.answers = new Map();
  state.itemResults = new Map();
  state.recordedIds = new Set();
  state.instantStreak = 0;
  state.isGraded = false;
  state.gradeSummary = null;
  state.reviewFilter = 'all';
  state.focusIndex = 0;
  state.startedAtMs = Date.now();
  state.elapsedSec = 0;
  state.isPaused = false;

  dom.pauseOverlay.classList.add('hidden');
  if (dom.hudPauseBtn) {
    dom.hudPauseBtn.innerHTML = `${icon('pause', { size: 14 })}<span>Tạm dừng</span>`;
  }
  dom.setupView.classList.add('hidden');
  dom.testView.classList.remove('hidden');
  dom.scorePanel.classList.add('hidden');
  dom.scorePanel.textContent = '';
  dom.submitWrap.classList.remove('hidden');
  const submitText =
    state.settings.feedbackMode === 'instant'
      ? 'Hoàn thành & Xem tổng kết'
      : 'Nộp bài & Xem kết quả';
  if (dom.submitLabel) {
    dom.submitLabel.textContent = submitText;
  } else if (dom.submitBtn) {
    dom.submitBtn.innerHTML = `${icon('check-check', { size: 21, strokeWidth: 2.2 })}<span>${escapeHtml(submitText)}</span>`;
  }

  renderQuizWarnings();
  renderTestWorkspace();
  updateHudProgress();
  updateStreakPill();

  if (state.settings.timerMode !== 'none') {
    startTimer(false);
  } else {
    updateTimerDisplay();
    // Lightweight elapsed seconds tracker when untimed
    state.timerInterval = window.setInterval(() => {
      if (!state.isPaused && !state.isGraded) {
        state.elapsedSec += 1;
      }
    }, 1000);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderQuizWarnings() {
  dom.quizWarnings.textContent = '';
  const notices = [...(state.quiz?.warnings || [])];
  if (state.quiz?.cycledKeys?.length > 0) {
    notices.push(
      `Đã hết câu mới ở ${state.quiz.cycledKeys.length} nhóm — tự động bổ sung các câu đã làm cũ nhất.`
    );
  }
  if (notices.length === 0) {
    dom.quizWarnings.classList.add('hidden');
    return;
  }
  dom.quizWarnings.classList.remove('hidden');
  dom.quizWarnings.innerHTML = notices
    .map((msg) => `<div class="quiz-notice-item">${icon('info', { size: 15 })}<span>${escapeHtml(msg)}</span></div>`)
    .join('');
}

function updateHudProgress() {
  const items = state.quiz?.items || [];
  const total = items.length;
  let answeredCount = 0;
  for (const item of items) {
    if (isItemAnswered(item, state.answers.get(item.id))) answeredCount += 1;
  }
  const pct = total === 0 ? 0 : Math.round((answeredCount / total) * 100);
  dom.hudProgressText.textContent = `Đã làm ${answeredCount} / ${total}`;
  dom.hudProgressBar.style.width = `${pct}%`;

  const showFocusUi =
    state.settings.viewMode === 'focus' &&
    (!state.isGraded || state.reviewFilter === 'all') &&
    total > 0;
  dom.focusBarTop.classList.toggle('hidden', !showFocusUi);
  dom.focusBarBottom.classList.toggle('hidden', !showFocusUi);

  if (showFocusUi) {
    renderFocusNavigator(dom.focusNavGrid, {
      items,
      answers: state.answers,
      itemResults: state.itemResults,
      focusIndex: state.focusIndex,
      isItemAnswered,
    });
    dom.focusPosLabel.textContent = `Câu ${state.focusIndex + 1} / ${total}`;
    dom.focusPrevBtn.disabled = state.focusIndex <= 0;
    dom.focusNextBtn.disabled = state.focusIndex >= total - 1;
  }
}

function renderTestWorkspace() {
  renderQuizContent(dom.quizContent, {
    items: state.quiz?.items || [],
    answers: state.answers,
    itemResults: state.itemResults,
    settings: state.settings,
    topicMap: state.topicMap,
    contextMap: state.contextMap,
    isGraded: state.isGraded,
    reviewFilter: state.reviewFilter,
    focusIndex: state.focusIndex,
  });
  updateHudProgress();
}

function rerenderSingleCard(qid) {
  const items = state.quiz?.items || [];
  const idx = items.findIndex((it) => it.id === qid);
  if (idx === -1) return;
  const existing = dom.quizContent.querySelector(
    `.question-card[data-qid="${CSS.escape(qid)}"]`
  );
  if (!existing) return;
  const fresh = buildQuestionCardElement({
    item: items[idx],
    number: idx + 1,
    total: items.length,
    answer: state.answers.get(qid),
    gradeResult: state.itemResults.get(qid) || null,
    settings: state.settings,
    topicMap: state.topicMap,
    contextMap: state.contextMap,
    isGraded: state.isGraded,
  });
  existing.replaceWith(fresh);
  updateHudProgress();
}

function goToFocusIndex(newIndex) {
  const total = state.quiz?.items?.length || 0;
  if (total === 0) return;
  const clamped = Math.max(0, Math.min(total - 1, newIndex));
  if (clamped === state.focusIndex) return;
  state.focusIndex = clamped;
  renderTestWorkspace();
  if (
    state.settings.timerMode === 'per_question' &&
    state.settings.viewMode === 'focus' &&
    !state.isGraded
  ) {
    startTimer(true);
  }
  const activeFill = dom.quizContent.querySelector('.fill-input:not(:disabled)');
  if (activeFill) activeFill.focus();
}

function instantCheckItem(qid) {
  if (state.isGraded || state.itemResults.has(qid)) return;
  const item = state.quiz?.items?.find((it) => it.id === qid);
  if (!item) return;

  const ans = answerForGrader(item, state.answers.get(qid));
  const result = gradeItem(item, ans);
  state.itemResults.set(qid, result);
  state.instantStreak = result.correct ? state.instantStreak + 1 : 0;

  if (!state.recordedIds.has(qid)) {
    state.recordedIds.add(qid);
    state.progress = recordGradingResults([result]);
    syncHeaderBadges();
  }

  rerenderSingleCard(qid);
  updateStreakPill();
}

function requestSubmitQuiz() {
  if (!state.quiz || state.isGraded) return;
  const items = state.quiz.items;
  let unanswered = 0;
  for (const item of items) {
    if (!isItemAnswered(item, state.answers.get(item.id))) unanswered += 1;
  }

  if (unanswered > 0) {
    openConfirmModal({
      title: 'Còn câu chưa làm',
      message: `Bạn còn ${unanswered} / ${items.length} câu chưa trả lời. Bạn vẫn muốn nộp bài ngay chứ?`,
      okLabel: 'Nộp bài luôn',
      danger: false,
      onConfirm: () => finalizeQuiz(),
    });
  } else {
    finalizeQuiz();
  }
}

function finalizeQuiz() {
  if (!state.quiz || state.isGraded) return;
  stopTimer();
  setPaused(false);

  const items = state.quiz.items;
  const graderAnswers = {};
  for (const item of items) {
    graderAnswers[item.id] = answerForGrader(item, state.answers.get(item.id));
  }

  const grade = gradeQuiz(items, graderAnswers);
  state.isGraded = true;
  state.gradeSummary = grade;
  state.reviewFilter = 'all';

  const unrecordedResults = [];
  for (const r of grade.results) {
    state.itemResults.set(r.id, r);
    if (!state.recordedIds.has(r.id)) {
      state.recordedIds.add(r.id);
      unrecordedResults.push(r);
    }
  }

  if (unrecordedResults.length > 0) {
    state.progress = recordGradingResults(unrecordedResults);
  }

  const durationSec = Math.max(
    state.elapsedSec,
    Math.round((Date.now() - state.startedAtMs) / 1000)
  );
  const topicsUsed = [...new Set(items.map((it) => it.tag))];
  const modesUsed = MODE_ORDER.filter((m) => items.some((it) => it.type === m));
  const passScore = state.settings.passScore;

  state.history = addHistory({
    date: new Date().toISOString(),
    topics: topicsUsed,
    modes: modesUsed,
    score: grade.score,
    total: grade.total,
    percent: grade.percent,
    durationSec,
    pass: grade.percent >= passScore,
    passScore,
    byTopic: grade.byTopic,
    byMode: grade.byMode,
  });

  syncHeaderBadges();
  updateTimerDisplay();
  updateStreakPill();
  dom.submitWrap.classList.add('hidden');
  dom.scorePanel.classList.remove('hidden');

  renderScorePanel(dom.scorePanel, {
    grade,
    durationSec,
    passScore,
    cycledKeys: state.quiz.cycledKeys,
    topicMap: state.topicMap,
    reviewFilter: state.reviewFilter,
  });

  renderTestWorkspace();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function returnToSetup() {
  stopTimer();
  state.isPaused = false;
  state.instantStreak = 0;
  dom.pauseOverlay.classList.add('hidden');
  state.view = 'setup';
  state.quiz = null;
  state.answers.clear();
  state.itemResults.clear();
  state.recordedIds.clear();
  state.isGraded = false;
  state.gradeSummary = null;

  dom.testView.classList.add('hidden');
  dom.setupView.classList.remove('hidden');
  updateStreakPill();
  state.progress = loadProgress();
  state.history = loadHistory();
  renderSetup();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function requestExitQuiz() {
  if (state.isGraded) {
    returnToSetup();
    return;
  }
  openConfirmModal({
    title: 'Thoát bài làm hiện tại?',
    message: 'Các câu trả lời chưa nộp sẽ không được lưu vào lịch sử điểm. Bạn có chắc muốn quay về màn hình tùy chỉnh?',
    okLabel: 'Thoát bài làm',
    danger: true,
    onConfirm: () => returnToSetup(),
  });
}

function startMistakesPracticeNow() {
  const wrongEntries = Object.values(state.progress?.wrong || {});
  if (wrongEntries.length === 0) {
    showToast('Chưa có câu sai nào — bạn đang làm rất tốt!', 'info');
    return;
  }
  closeStatsModal();
  const wTopics = [...new Set(wrongEntries.map((e) => e.tag).filter((t) => state.topicMap.has(t)))];
  const wModes = MODE_ORDER.filter((m) => wrongEntries.some((e) => e.type === m));
  const mistakeConfig = {
    ...state.settings,
    selectedTopics: wTopics,
    enabledModes: wModes,
    countMode: 'total',
    totalCount: Math.min(50, wrongEntries.length),
    difficulties: ['easy', 'medium', 'hard'],
    selectedContexts: [],
    dialogueFilter: 'all',
    poolStrategy: 'mistakes_only',
  };
  startQuizWithConfig(mistakeConfig);
}

/* ==================== BACKUP EXPORT / IMPORT ==================== */

function handleExportBackup() {
  try {
    const payload = exportBackup();
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `beheard-grammar-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống tệp sao lưu tiến độ.', 'success');
  } catch (err) {
    showToast(err?.message || 'Không thể tạo tệp sao lưu.', 'error');
  }
}

function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const restored = importBackup(String(reader.result || ''));
      state.settings = restored.settings;
      state.progress = restored.progress;
      state.history = restored.history;
      renderSetup();
      openStatsModal();
      showToast('Khôi phục tiến độ học tập thành công!', 'success');
    } catch (err) {
      showToast(err?.message || 'Tệp sao lưu không hợp lệ.', 'error');
    }
  };
  reader.onerror = () => {
    showToast('Không thể đọc tệp đã chọn.', 'error');
  };
  reader.readAsText(file, 'utf-8');
}

/* ==================== EVENT DELEGATION ==================== */

function bindEvents() {
  // Search topics
  dom.topicSearch?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderTopicsByCategory(dom.topicsContainer, {
      manifest: state.manifest,
      settings: state.settings,
      progress: state.progress,
      searchQuery: state.searchQuery,
    });
  });

  // Advanced panel toggle (chevron rotated smoothly via CSS on aria-expanded)
  dom.advToggleBtn?.addEventListener('click', () => {
    const isHidden = dom.advPanel.classList.toggle('hidden');
    dom.advToggleBtn.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
  });

  // Global click delegation
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) {
      // Close modal when clicking backdrop
      if (e.target === dom.statsModal) closeStatsModal();
      if (e.target === dom.confirmModal) closeConfirmModal();
      return;
    }

    const action = target.getAttribute('data-action');

    switch (action) {
      case 'toggle-theme':
        toggleTheme();
        break;
      case 'open-stats':
        openStatsModal();
        break;
      case 'close-stats':
        closeStatsModal();
        break;
      case 'close-confirm':
        closeConfirmModal();
        break;
      case 'confirm-ok': {
        const cb = state.confirmCallback;
        closeConfirmModal();
        if (typeof cb === 'function') cb();
        break;
      }
      case 'practice-mistakes-now':
        startMistakesPracticeNow();
        break;
      case 'apply-preset':
        applyPreset(target.getAttribute('data-preset'));
        break;
      case 'select-all-topics':
        if (state.manifest) {
          updateSettings({ selectedTopics: state.manifest.topics.map((t) => t.id) });
        }
        break;
      case 'clear-all-topics':
        updateSettings({ selectedTopics: [] });
        break;
      case 'select-tenses-topics':
        if (state.manifest) {
          const tenses = state.manifest.topics
            .filter((t) => t.category === 'tenses')
            .map((t) => t.id);
          updateSettings({ selectedTopics: tenses });
        }
        break;
      case 'select-weak-topics': {
        if (!state.manifest) break;
        const weak = state.manifest.topics
          .filter((t) => {
            const st = state.progress?.topicStats?.[t.id];
            return st && st.total > 0 && st.correct / st.total < 0.75;
          })
          .map((t) => t.id);
        if (weak.length === 0) {
          showToast('Chưa có chủ đề yếu (<75% đúng). Làm thêm bài để nhận gợi ý nhé.', 'info');
        } else {
          updateSettings({ selectedTopics: weak });
          showToast(`Đã chọn ${weak.length} chủ đề cần cải thiện.`, 'success');
        }
        break;
      }
      case 'toggle-category': {
        if (!state.manifest) break;
        const catId = target.getAttribute('data-category');
        const catTopics = state.manifest.topics
          .filter((t) => t.category === catId)
          .map((t) => t.id);
        const cur = new Set(state.settings.selectedTopics || []);
        const allIn = catTopics.every((id) => cur.has(id));
        if (allIn) {
          catTopics.forEach((id) => cur.delete(id));
        } else {
          catTopics.forEach((id) => cur.add(id));
        }
        updateSettings({ selectedTopics: [...cur] });
        break;
      }
      case 'set-count-mode': {
        const val = target.getAttribute('data-value');
        if (val === 'per_mode' || val === 'total') {
          updateSettings({ countMode: val });
        }
        break;
      }
      case 'toggle-diff': {
        const d = target.getAttribute('data-diff');
        const cur = new Set(state.settings.difficulties || []);
        if (cur.has(d)) cur.delete(d);
        else cur.add(d);
        updateSettings({ difficulties: ['easy', 'medium', 'hard'].filter((x) => cur.has(x)) });
        break;
      }
      case 'clear-contexts':
        updateSettings({ selectedContexts: [] });
        break;
      case 'toggle-context': {
        const ctxId = target.getAttribute('data-context');
        const cur = new Set(state.settings.selectedContexts || []);
        if (cur.has(ctxId)) cur.delete(ctxId);
        else cur.add(ctxId);
        const totalCtx = state.manifest?.contexts?.length || 10;
        updateSettings({ selectedContexts: cur.size >= totalCtx ? [] : [...cur] });
        break;
      }
      case 'set-setting': {
        const key = target.getAttribute('data-setting');
        const val = target.getAttribute('data-value');
        if (key && val !== null) {
          updateSettings({ [key]: val });
        }
        break;
      }
      case 'set-timer-mins': {
        const mins = Number(target.getAttribute('data-mins'));
        if (Number.isFinite(mins) && mins >= 1) {
          updateSettings({ timerMinutes: mins });
        }
        break;
      }
      case 'reset-seen-selected': {
        const topics = state.settings.selectedTopics || [];
        const modes = state.settings.enabledModes || [];
        const scopeLabel =
          topics.length > 0
            ? `${topics.length} chủ đề & ${modes.length || 4} dạng đang chọn`
            : 'toàn bộ kho bài tập';
        openConfirmModal({
          title: 'Đặt lại câu đã luyện?',
          message: `Đặt lại trạng thái "đã luyện" cho ${scopeLabel}? Điểm thống kê và lịch sử làm bài vẫn được giữ nguyên.`,
          okLabel: 'Đặt lại',
          danger: false,
          onConfirm: () => {
            state.progress = resetSeen(
              topics.length > 0 ? topics : null,
              modes.length > 0 ? modes : null
            );
            renderSetup();
            showToast('Đã đặt lại trạng thái câu đã luyện.', 'success');
          },
        });
        break;
      }
      case 'reset-settings':
        state.settings = resetSettings();
        renderSetup();
        showToast('Đã khôi phục cài đặt mặc định.', 'info');
        break;
      case 'start-quiz':
        startQuizWithConfig();
        break;

      // Active quiz interactions
      case 'select-option': {
        if (state.isGraded) break;
        const qid = target.getAttribute('data-qid');
        const idx = Number(target.getAttribute('data-idx'));
        if (!qid || !Number.isInteger(idx)) break;
        if (state.itemResults.has(qid)) break;

        state.answers.set(qid, idx);
        if (state.settings.feedbackMode === 'instant') {
          instantCheckItem(qid);
        } else {
          rerenderSingleCard(qid);
        }
        break;
      }
      case 'order-add': {
        if (state.isGraded) break;
        const qid = target.getAttribute('data-qid');
        const tokIdx = Number(target.getAttribute('data-idx'));
        if (!qid || !Number.isInteger(tokIdx) || state.itemResults.has(qid)) break;
        const cur = Array.isArray(state.answers.get(qid)) ? [...state.answers.get(qid)] : [];
        if (!cur.includes(tokIdx)) {
          cur.push(tokIdx);
          state.answers.set(qid, cur);
          rerenderSingleCard(qid);
        }
        break;
      }
      case 'order-remove': {
        if (state.isGraded) break;
        const qid = target.getAttribute('data-qid');
        const pos = Number(target.getAttribute('data-pos'));
        if (!qid || !Number.isInteger(pos) || state.itemResults.has(qid)) break;
        const cur = Array.isArray(state.answers.get(qid)) ? [...state.answers.get(qid)] : [];
        if (pos >= 0 && pos < cur.length) {
          cur.splice(pos, 1);
          state.answers.set(qid, cur);
          rerenderSingleCard(qid);
        }
        break;
      }
      case 'order-undo': {
        if (state.isGraded) break;
        const qid = target.getAttribute('data-qid');
        if (!qid || state.itemResults.has(qid)) break;
        const cur = Array.isArray(state.answers.get(qid)) ? [...state.answers.get(qid)] : [];
        if (cur.length > 0) {
          cur.pop();
          state.answers.set(qid, cur);
          rerenderSingleCard(qid);
        }
        break;
      }
      case 'order-clear': {
        if (state.isGraded) break;
        const qid = target.getAttribute('data-qid');
        if (!qid || state.itemResults.has(qid)) break;
        state.answers.set(qid, []);
        rerenderSingleCard(qid);
        break;
      }
      case 'instant-check': {
        const qid = target.getAttribute('data-qid');
        if (qid) instantCheckItem(qid);
        break;
      }
      case 'focus-prev':
        goToFocusIndex(state.focusIndex - 1);
        break;
      case 'focus-next':
        goToFocusIndex(state.focusIndex + 1);
        break;
      case 'focus-jump': {
        const qIndex = Number(target.getAttribute('data-qindex'));
        if (Number.isInteger(qIndex)) goToFocusIndex(qIndex);
        break;
      }
      case 'toggle-pause':
        setPaused(!state.isPaused);
        break;
      case 'resume-quiz':
        setPaused(false);
        break;
      case 'exit-quiz':
        requestExitQuiz();
        break;
      case 'submit-quiz':
        requestSubmitQuiz();
        break;

      // Review panel actions
      case 'review-filter': {
        const filter = target.getAttribute('data-filter') || 'all';
        state.reviewFilter = filter;
        dom.scorePanel.querySelectorAll('[data-action="review-filter"]').forEach((btn) => {
          btn.classList.toggle('is-active', btn.getAttribute('data-filter') === filter);
        });
        renderTestWorkspace();
        break;
      }
      case 'retry-wrong': {
        if (!state.gradeSummary) break;
        const retryItems = state.gradeSummary.results
          .filter((r) => !r.correct)
          .map((r) => r.item);
        if (retryItems.length === 0) {
          showToast('Bạn đã làm đúng hết rồi!', 'success');
          break;
        }
        startQuizWithConfig(null, retryItems);
        break;
      }
      case 'new-same-config':
        startQuizWithConfig();
        break;
      case 'back-to-setup':
        returnToSetup();
        break;

      // Stats modal data actions
      case 'export-backup':
        handleExportBackup();
        break;
      case 'trigger-import': {
        const fileInput = document.getElementById('import-backup-input');
        if (fileInput) {
          fileInput.value = '';
          fileInput.click();
        }
        break;
      }
      case 'confirm-reset-seen-all': {
        const total = state.manifest?.totalQuestions || 0;
        const totalLabel = total > 0 ? `Tất cả ${formatNumber(total)} câu hỏi` : 'Tất cả câu hỏi';
        openConfirmModal({
          title: 'Đặt lại toàn bộ câu đã luyện?',
          message: `${totalLabel} sẽ được đánh dấu lại là "chưa làm". Điểm thống kê và lịch sử vẫn được giữ nguyên.`,
          okLabel: 'Đặt lại tất cả',
          danger: false,
          onConfirm: () => {
            state.progress = resetSeen();
            renderSetup();
            openStatsModal();
            showToast('Đã đặt lại toàn bộ lịch sử câu đã luyện.', 'success');
          },
        });
        break;
      }
      case 'confirm-clear-all':
        openConfirmModal({
          title: 'Xóa toàn bộ tiến độ học tập?',
          message: 'Hành động này sẽ xóa vĩnh viễn cài đặt, câu đã luyện, danh sách câu sai và lịch sử điểm trên thiết bị này. Bạn nên sao lưu tiến độ trước khi xóa.',
          okLabel: 'Xóa vĩnh viễn',
          danger: true,
          onConfirm: () => {
            clearAll();
            state.settings = loadSettings();
            state.progress = loadProgress();
            state.history = loadHistory();
            renderSetup();
            openStatsModal();
            showToast('Đã xóa toàn bộ tiến độ đã lưu.', 'info');
          },
        });
        break;

      default:
        break;
    }
  });

  // Change events (checkboxes, selects, file import)
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'import-backup-input') {
      handleImportFile(el.files && el.files[0]);
      return;
    }

    const action = el.getAttribute('data-action');
    if (action === 'toggle-topic') {
      const tid = el.getAttribute('data-topic');
      const cur = new Set(state.settings.selectedTopics || []);
      if (el.checked) cur.add(tid);
      else cur.delete(tid);
      updateSettings({ selectedTopics: [...cur] });
      return;
    }

    if (action === 'toggle-mode') {
      const m = el.getAttribute('data-mode');
      const cur = new Set(state.settings.enabledModes || []);
      if (el.checked) cur.add(m);
      else cur.delete(m);
      updateSettings({ enabledModes: MODE_ORDER.filter((x) => cur.has(x)) });
      return;
    }

    const settingKey = el.getAttribute('data-setting');
    if (settingKey) {
      if (el.type === 'checkbox') {
        updateSettings({ [settingKey]: el.checked });
      } else if (el.tagName === 'SELECT') {
        updateSettings({ [settingKey]: el.value });
      }
    }
  });

  // Input events (fill-in-the-blank typing, sliders, numeric inputs)
  document.addEventListener('input', (e) => {
    const el = e.target;
    const action = el.getAttribute('data-action');

    if (action === 'fill-input') {
      const qid = el.getAttribute('data-qid');
      if (!qid || state.isGraded || state.itemResults.has(qid)) return;
      const val = el.value;
      state.answers.set(qid, val);

      // Update live blank preview & instant check button without replacing focused input
      const card = el.closest('.question-card');
      if (card) {
        const blank = card.querySelector('.inline-blank');
        if (blank) {
          if (val.trim()) {
            blank.textContent = val.trim();
            blank.classList.add('is-filled');
          } else {
            blank.innerHTML = '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;';
            blank.classList.remove('is-filled');
          }
        }
        const instantBtn = card.querySelector('[data-action="instant-check"]');
        if (instantBtn) {
          instantBtn.disabled = !val.trim();
        }
      }
      updateHudProgress();
      return;
    }

    if (action === 'per-mode-slider' || action === 'per-mode-input') {
      const mode = el.getAttribute('data-mode');
      const n = Math.max(1, Math.min(200, Math.round(Number(el.value) || 1)));
      if (action === 'per-mode-input' && el.value === '') return;
      state.settings = saveSettings({
        perModeCounts: { ...state.settings.perModeCounts, [mode]: n },
      });
      // Sync sibling input/slider cleanly without stealing focus
      const row = el.closest('.count-row');
      if (row) {
        const numEl = row.querySelector('[data-action="per-mode-input"]');
        const rngEl = row.querySelector('[data-action="per-mode-slider"]');
        if (numEl && numEl !== el) numEl.value = String(n);
        if (rngEl && rngEl !== el) {
          const sliderMax = Number(rngEl.max) || 200;
          rngEl.value = String(Math.min(sliderMax, n));
        }
      }
      const summary = computeSetupSummary();
      renderSummaryBar(dom.summaryBar, { summary, settings: state.settings });
      dom.startBtn.disabled = Boolean(summary.errorMsg) || state.isLoadingQuiz;
      return;
    }

    if (action === 'total-count-slider' || action === 'total-count-input') {
      if (action === 'total-count-input' && el.value === '') return;
      const n = Math.max(1, Math.min(800, Math.round(Number(el.value) || 1)));
      state.settings = saveSettings({ totalCount: n });
      const box = el.closest('.total-count-box');
      if (box) {
        const numEl = box.querySelector('[data-action="total-count-input"]');
        const rngEl = box.querySelector('[data-action="total-count-slider"]');
        if (numEl && numEl !== el) numEl.value = String(n);
        if (rngEl && rngEl !== el) rngEl.value = String(Math.min(120, Math.max(4, n)));
        const preview = box.querySelector('.split-preview');
        const q = computeModeQuotas(state.settings);
        const enabledModes = MODE_ORDER.filter((m) => (state.settings.enabledModes || []).includes(m));
        if (preview) {
          preview.innerHTML = renderSplitPreviewHtml(enabledModes, q);
        }
      }
      const summary = computeSetupSummary();
      renderSummaryBar(dom.summaryBar, { summary, settings: state.settings });
      dom.startBtn.disabled = Boolean(summary.errorMsg) || state.isLoadingQuiz;
      return;
    }

    if (el.id === 'timer-minutes-input') {
      if (el.value === '') return;
      const mins = Math.max(1, Math.min(180, Math.round(Number(el.value) || 15)));
      state.settings = saveSettings({ timerMinutes: mins });
      syncAdvancedControlStates();
      return;
    }

    if (el.id === 'timer-perq-input') {
      if (el.value === '') return;
      const secs = Math.max(5, Math.min(600, Math.round(Number(el.value) || 45)));
      state.settings = saveSettings({ timerSecondsPerQ: secs });
      return;
    }

    if (el.id === 'pass-score-input') {
      const pct = Math.max(10, Math.min(100, Math.round(Number(el.value) || 80)));
      state.settings = saveSettings({ passScore: pct });
      if (dom.passScoreVal) dom.passScoreVal.textContent = `${pct}%`;
    }
  });

  // Keyboard ergonomics
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!dom.confirmModal.classList.contains('hidden')) {
        closeConfirmModal();
        return;
      }
      if (!dom.statsModal.classList.contains('hidden')) {
        closeStatsModal();
        return;
      }
      if (state.isPaused) {
        setPaused(false);
        return;
      }
    }

    // Enter inside fill-in-the-blank input
    if (e.key === 'Enter' && e.target.matches('[data-action="fill-input"]')) {
      e.preventDefault();
      const qid = e.target.getAttribute('data-qid');
      if (state.settings.feedbackMode === 'instant') {
        if (e.target.value.trim()) instantCheckItem(qid);
      } else if (state.settings.viewMode === 'focus' && state.quiz) {
        if (state.focusIndex < state.quiz.items.length - 1) {
          goToFocusIndex(state.focusIndex + 1);
        }
      }
      return;
    }

    // Arrow keys in Focus mode when not typing
    const isTyping =
      e.target &&
      (e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.tagName === 'SELECT');
    if (
      !isTyping &&
      state.view === 'test' &&
      !state.isPaused &&
      state.settings.viewMode === 'focus' &&
      dom.statsModal.classList.contains('hidden') &&
      dom.confirmModal.classList.contains('hidden')
    ) {
      if (e.key === 'ArrowLeft') goToFocusIndex(state.focusIndex - 1);
      if (e.key === 'ArrowRight') goToFocusIndex(state.focusIndex + 1);
    }
  });
}

/* ==================== BOOTSTRAP ==================== */

async function init() {
  cacheDom();
  initTheme();
  bindEvents();

  if (window.location.protocol === 'file:') {
    // Banner is already displayed by classic inline script; skip failing fetch
    return;
  }

  try {
    const manifest = await loadManifest();
    state.manifest = manifest;
    state.topicMap = new Map((manifest.topics || []).map((t) => [t.id, t]));
    state.contextMap = new Map((manifest.contexts || []).map((c) => [c.id, c]));

    // Prune any stale topic IDs saved from an older catalog
    const validSelected = (state.settings.selectedTopics || []).filter((id) =>
      state.topicMap.has(id)
    );
    if (validSelected.length !== state.settings.selectedTopics.length) {
      state.settings = saveSettings({
        selectedTopics:
          validSelected.length > 0
            ? validSelected
            : manifest.topics?.[0]
            ? [manifest.topics[0].id]
            : [],
      });
    }

    dom.appError?.classList.add('hidden');
    renderSetup();
  } catch (err) {
    console.error(err);
    if (dom.appError) {
      dom.appError.classList.remove('hidden');
      dom.appError.innerHTML = `
        <div class="protocol-banner-title">
          ${icon('alert-triangle', { size: 18 })}
          <span>Không thể tải kho bài tập</span>
        </div>
        <p>Kết nối tạm thời bị gián đoạn nên chưa thể mở danh sách chủ đề. Vui lòng kiểm tra mạng và tải lại trang.</p>
      `;
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
