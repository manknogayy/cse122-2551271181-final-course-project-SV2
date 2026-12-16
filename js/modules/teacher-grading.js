import { create, getAll, update } from '../api.js';
import { rankScores } from '../leaderboard.js';
import { escapeHTML, formatDateTime, getSubjectMeta, initApp, refreshNavBadges, renderState, showToast } from '../main.js';

let submissionsCache = [];
let challengesCache = [];
let scoresCache = [];
let activeSubmission = null;
let activeMaxScore = 100;
let activeRubricCaps = { stem: 40, creative: 30, practical: 30 };
let statusFilter = 'all';
let subjectFilter = 'all';
let typeFilter = 'all';
let sortMode = 'pending-first';
let searchKeyword = '';
let viewMode = 'table';

const STATUS_META = {
  pending: { text: 'Đang chờ', cls: 'badge-pending' },
  completed: { text: 'Hoàn thành', cls: 'badge-completed' },
  rejected: { text: 'Bị từ chối', cls: 'badge-rejected' }
};

const listHost = document.getElementById('gradingListHost');
const summaryEl = document.getElementById('gradingSummary');
const modalEl = document.getElementById('gradingModal');
const filePreviewBox = document.getElementById('modalFilePreviewBox');
const fileLinkBtn = document.getElementById('modalFileLink');
const scoreStem = document.getElementById('scoreStem');
const scoreCreative = document.getElementById('scoreCreative');
const scorePractical = document.getElementById('scorePractical');
const totalEl = document.getElementById('rubricTotalScore');
const fillBarEl = document.getElementById('rubricFillBar');
const syncPreviewEl = document.getElementById('gradingSyncPreview');
const decisionEl = document.getElementById('gradingDecision');
const submitBtnEl = document.getElementById('btnSubmitGrading');

function getSubmissionMaxScore(submission) {
  if (typeof submission?.maxScore === 'number' && submission.maxScore > 0) {
    return submission.maxScore;
  }
  if (submission?.type === 'challenge') {
    const ch = challengesCache.find((c) => c.id === submission.targetId);
    if (ch && Number(ch.points) > 0) return Number(ch.points);
  }
  return 100;
}

function getRubricCaps(maxScore) {
  const stem = Math.round(maxScore * 0.4);
  const creative = Math.round(maxScore * 0.3);
  const practical = Math.max(0, maxScore - stem - creative);
  return { stem, creative, practical };
}

function computeRubricTotal() {
  const total = (Number(scoreStem.value) || 0) + (Number(scoreCreative.value) || 0) + (Number(scorePractical.value) || 0);
  totalEl.textContent = `${total} / ${activeMaxScore}`;
  if (fillBarEl) {
    const pct = activeMaxScore > 0 ? Math.max(0, Math.min(100, Math.round((total / activeMaxScore) * 100))) : 0;
    fillBarEl.style.width = `${pct}%`;
    fillBarEl.style.background = decisionEl?.value === 'rejected' ? 'var(--status-rejected)' : 'var(--primary)';
  }
  updateSyncPreview(total);
  return total;
}

/* Xem trước thay đổi điểm & thứ hạng khi đồng bộ sang scores */
function updateSyncPreview(totalScore) {
  if (!syncPreviewEl || !activeSubmission) return;
  const decision = decisionEl?.value || 'completed';
  const previousScore = activeSubmission.status === 'completed' ? Number(activeSubmission.score) || 0 : 0;
  const nextScore = decision === 'completed' ? totalScore : 0;
  const delta = nextScore - previousScore;
  const existing = scoresCache.find((s) => s.studentId === activeSubmission.studentId);
  const currentTotal = existing ? Number(existing.score) || 0 : 0;
  const projectedTotal = Math.max(0, currentTotal + delta);

  const simulated = existing
    ? scoresCache.map((s) => (s.id === existing.id ? { ...s, score: projectedTotal } : s))
    : (nextScore > 0 ? [...scoresCache, { studentId: activeSubmission.studentId, studentName: activeSubmission.studentName, score: projectedTotal }] : scoresCache);
  const ranked = rankScores(simulated);
  const nextRankIdx = ranked.findIndex((s) => s.studentId === activeSubmission.studentId);
  const rankText = nextRankIdx >= 0 ? `#${nextRankIdx + 1}` : 'Chưa xếp hạng';
  const deltaLabel = delta >= 0 ? `+${delta}` : String(delta);

  syncPreviewEl.textContent = existing
    ? `Đồng bộ scores: ${currentTotal} đ → ${projectedTotal} đ (${deltaLabel} đ) · Dự kiến ${rankText}`
    : (nextScore > 0
      ? `Tạo mới bản ghi scores: ${projectedTotal} đ · Dự kiến ${rankText}`
      : 'Từ chối bài nộp: không cộng điểm vào bảng xếp hạng');
}

function updateDecisionButton() {
  if (!submitBtnEl || !decisionEl) return;
  const isReject = decisionEl.value === 'rejected';
  submitBtnEl.textContent = isReject ? 'Từ chối & Gửi phản hồi' : 'Duyệt & Đồng bộ BXH';
  submitBtnEl.className = isReject ? 'btn btn-danger' : 'btn btn-primary';
  computeRubricTotal();
}

function updateStatsAndCounters() {
  const counts = {
    all: submissionsCache.length,
    pending: submissionsCache.filter((s) => s.status === 'pending').length,
    completed: submissionsCache.filter((s) => s.status === 'completed').length,
    rejected: submissionsCache.filter((s) => s.status === 'rejected').length
  };
  const labels = { all: 'Tất cả', pending: 'Đang chờ', completed: 'Hoàn thành', rejected: 'Bị từ chối' };
  Object.keys(counts).forEach((key) => {
    const tab = document.querySelector(`[data-status="${key}"]`);
    if (tab) tab.textContent = `${labels[key]} (${counts[key]})`;
  });

  const completedSubs = submissionsCache.filter((s) => s.status === 'completed' && typeof s.score === 'number');
  const avg = completedSubs.length
    ? (completedSubs.reduce((sum, s) => sum + s.score, 0) / completedSubs.length).toFixed(1)
    : '0.0';

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText('gradeStatPending', String(counts.pending).padStart(2, '0'));
  setText('gradeStatCompleted', String(counts.completed).padStart(2, '0'));
  setText('gradeStatRejected', String(counts.rejected).padStart(2, '0'));
  setText('gradeStatAvg', avg);
}

function renderSubmissions() {
  updateStatsAndCounters();
  const filtered = submissionsCache.filter((item) => {
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchSubject = subjectFilter === 'all' || item.subjectId === subjectFilter;
    const matchType = typeFilter === 'all' || item.type === typeFilter;
    const q = searchKeyword.toLowerCase();
    const matchQuery = !q || item.studentName.toLowerCase().includes(q) || item.targetTitle.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
    return matchStatus && matchSubject && matchType && matchQuery;
  });

  const orderWeight = { pending: 0, rejected: 1, completed: 2 };
  filtered.sort((a, b) => {
    if (sortMode === 'score-desc') {
      return (Number(b.score) || -1) - (Number(a.score) || -1);
    }
    if (sortMode === 'pending-first') {
      const diff = (orderWeight[a.status] ?? 9) - (orderWeight[b.status] ?? 9);
      if (diff !== 0) return diff;
    }
    return new Date(b.submittedAt) - new Date(a.submittedAt);
  });

  summaryEl.textContent = `${filtered.length} bài nộp`;

  if (!filtered.length) {
    renderState(listHost, 'empty', {
      title: 'Không có bài nộp cần chấm',
      description: 'Thay đổi trạng thái lọc hoặc từ khóa tìm kiếm.'
    });
    return;
  }

  if (viewMode === 'card') {
    listHost.innerHTML = `<div class="tc-grading-cards">${filtered.map((item) => {
      const st = STATUS_META[item.status] || STATUS_META.pending;
      const sub = getSubjectMeta(item.subjectId);
      const maxScore = getSubmissionMaxScore(item);
      const scoreText = typeof item.score === 'number' ? `${item.score} / ${maxScore}` : 'Chưa chấm';
      return `
        <article class="tc-project-card">
          <div class="tc-project-head">
            <div>
              <div class="mono form-hint">${escapeHTML(item.id.toUpperCase())} · ${escapeHTML(item.classId)}</div>
              <h3 class="tc-project-title">${escapeHTML(item.studentName)}</h3>
            </div>
            <span class="badge ${st.cls}">${st.text}</span>
          </div>
          <div class="tc-stem-tags">
            <span class="badge ${sub.cls}">${escapeHTML(sub.label)}</span>
            <span class="badge ${item.type === 'project' ? 'badge-stem-s' : 'badge-stem-t'}">${item.type === 'project' ? 'Dự án' : 'Thử thách'}</span>
          </div>
          <p class="tc-muted-copy"><strong>${escapeHTML(item.targetTitle)}</strong> — ${escapeHTML(item.content)}</p>
          <div class="tc-card-foot">
            <span class="mono"><strong>${scoreText}</strong> · ${escapeHTML(formatDateTime(item.submittedAt))}</span>
            <button type="button" class="btn ${item.status === 'pending' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-open-grade="${escapeHTML(item.id)}">
              ${item.status === 'pending' ? 'Chấm điểm' : 'Cập nhật'}
            </button>
          </div>
        </article>
      `;
    }).join('')}</div>`;
    return;
  }

  listHost.innerHTML = `
    <div class="table-wrap">
      <table class="data-table tc-grading-table">
        <caption class="sr-only">Danh sách bài nộp học sinh chờ chấm điểm và phản hồi</caption>
        <thead>
          <tr>
            <th scope="col">Học sinh</th>
            <th scope="col">Bài nộp</th>
            <th scope="col">Phân môn</th>
            <th scope="col">Thời gian</th>
            <th scope="col">Trạng thái</th>
            <th scope="col">Điểm</th>
            <th scope="col">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map((item) => {
            const st = STATUS_META[item.status] || STATUS_META.pending;
            const sub = getSubjectMeta(item.subjectId);
            const maxScore = getSubmissionMaxScore(item);
            const scoreText = typeof item.score === 'number' ? `${item.score} / ${maxScore}` : `— / ${maxScore}`;
            return `
              <tr>
                <td data-label="Học sinh"><strong>${escapeHTML(item.studentName)}</strong><div class="form-hint">${escapeHTML(item.classId)} · ${escapeHTML(item.id.toUpperCase())}</div></td>
                <td data-label="Bài nộp">${escapeHTML(item.targetTitle)}<div class="form-hint">${item.type === 'project' ? 'Dự án liên môn' : 'Thử thách 4 bước'}</div></td>
                <td data-label="Phân môn"><span class="badge ${sub.cls}">${escapeHTML(sub.label)}</span></td>
                <td data-label="Thời gian" class="mono">${escapeHTML(formatDateTime(item.submittedAt))}</td>
                <td data-label="Trạng thái"><span class="badge ${st.cls}">${st.text}</span></td>
                <td data-label="Điểm" class="mono"><strong>${scoreText}</strong></td>
                <td data-label="Thao tác">
                  <button type="button" class="btn ${item.status === 'pending' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-open-grade="${escapeHTML(item.id)}">
                    ${item.status === 'pending' ? 'Chấm điểm' : 'Sửa điểm'}
                  </button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function openGradingModal(submission) {
  activeSubmission = submission;
  activeMaxScore = getSubmissionMaxScore(submission);
  activeRubricCaps = getRubricCaps(activeMaxScore);

  const st = STATUS_META[submission.status] || STATUS_META.pending;
  const sub = getSubjectMeta(submission.subjectId);
  document.getElementById('modalSubmCode').textContent = `${submission.id.toUpperCase()} · ${submission.classId}`;
  const stEl = document.getElementById('modalSubmStatus');
  stEl.textContent = st.text;
  stEl.className = `badge ${st.cls}`;
  document.getElementById('modalStudentInfo').textContent = `${submission.studentName} — ${submission.targetTitle}`;
  document.getElementById('modalMetaTags').innerHTML = `
    <span class="badge ${sub.cls}">${escapeHTML(sub.label)}</span>
    <span class="badge ${submission.type === 'project' ? 'badge-stem-s' : 'badge-stem-t'}">${submission.type === 'project' ? 'Dự án' : 'Thử thách'}</span>
    <span class="badge badge-archived">Thang ${activeMaxScore} đ</span>
  `;
  document.getElementById('modalSubmContent').textContent = submission.content;

  const fileName = submission.fileUrl || 'khong-co-tep.pdf';
  fileLinkBtn.textContent = `Xem tệp đính kèm: ${fileName}`;
  fileLinkBtn.setAttribute('aria-expanded', 'false');
  filePreviewBox.classList.add('is-hidden');
  filePreviewBox.innerHTML = `
    <div class="mono form-hint">Tài liệu minh chứng · ${escapeHTML(fileName)}</div>
    <p class="tc-muted-copy" style="margin-top:4px;">Loại: <strong>${submission.type === 'project' ? 'Báo cáo dự án liên môn' : 'Bài giải thử thách 4 bước'}</strong> · Thời gian nộp: ${escapeHTML(formatDateTime(submission.submittedAt))}</p>
    <p class="tc-muted-copy" style="margin-top:4px;">Tóm tắt nội dung: ${escapeHTML(submission.content)}</p>
  `;

  document.getElementById('rubricLegend').textContent = `Tiêu chí Rubric (Thang 0–${activeMaxScore})`;
  document.getElementById('hintStem').textContent = `Tối đa ${activeRubricCaps.stem} điểm`;
  document.getElementById('hintCreative').textContent = `Tối đa ${activeRubricCaps.creative} điểm`;
  document.getElementById('hintPractical').textContent = `Tối đa ${activeRubricCaps.practical} điểm`;
  scoreStem.max = String(activeRubricCaps.stem);
  scoreCreative.max = String(activeRubricCaps.creative);
  scorePractical.max = String(activeRubricCaps.practical);

  const defaultRubric = {
    stem: Math.round(activeRubricCaps.stem * 0.85),
    creative: Math.round(activeRubricCaps.creative * 0.85),
    practical: Math.round(activeRubricCaps.practical * 0.85)
  };
  const rubric = submission.rubric || defaultRubric;
  scoreStem.value = Math.min(activeRubricCaps.stem, Number(rubric.stem) ?? defaultRubric.stem);
  scoreCreative.value = Math.min(activeRubricCaps.creative, Number(rubric.creative) ?? defaultRubric.creative);
  scorePractical.value = Math.min(activeRubricCaps.practical, Number(rubric.practical) ?? defaultRubric.practical);

  decisionEl.value = submission.status === 'rejected' ? 'rejected' : 'completed';
  document.getElementById('gradingFeedback').value = submission.feedback || '';
  document.getElementById('errGradingRubric').textContent = '';
  document.getElementById('errGradingFeedback').textContent = '';

  updateDecisionButton();
  modalEl.classList.remove('is-hidden');
}

function closeGradingModal() {
  modalEl.classList.add('is-hidden');
  filePreviewBox?.classList.add('is-hidden');
  activeSubmission = null;
}

/* Đồng bộ điểm mới chấm từ submissions sang thực thể scores và tính lại rank toàn bảng */
async function syncScores(submission, newScore, maxScore, decision, feedbackText) {
  const scores = await getAll('scores');
  const existing = scores.find((s) => s.studentId === submission.studentId);
  const previousScore = submission.status === 'completed' ? Number(submission.score) || 0 : 0;
  const nextScore = decision === 'completed' ? newScore : 0;
  const delta = nextScore - previousScore;
  const projectCountDelta = submission.type === 'project'
    ? Number(decision === 'completed') - Number(submission.status === 'completed')
    : 0;

  if (existing) {
    const nextProject = Math.max(0, (Number(existing.projectScore) || 0) + (submission.type === 'project' ? delta : 0));
    const nextChallenge = Math.max(0, (Number(existing.challengeScore) || 0) + (submission.type === 'challenge' ? delta : 0));
    const nextTotal = Math.max(0, (Number(existing.score) || 0) + delta);
    const completedProjects = Math.max(0, (Number(existing.completedProjects) || 0) + projectCountDelta);
    const history = delta !== 0
      ? (Array.isArray(existing.history) ? [...existing.history.slice(1), nextTotal] : [nextTotal])
      : existing.history;
    const badge = nextTotal >= 250 ? 'Nhà phát minh STEM' : nextTotal >= 220 ? 'Chuyên gia giải pháp' : 'Đang bứt phá';

    await update('scores', existing.id, {
      submissionId: submission.id,
      projectScore: nextProject,
      challengeScore: nextChallenge,
      score: nextTotal,
      maxScore,
      completedProjects,
      history,
      badge,
      feedback: feedbackText || existing.feedback || 'Đã cập nhật điểm đánh giá.',
      gradedBy: 'usr_02',
      updatedAt: new Date().toISOString()
    });
  } else if (nextScore > 0) {
    await create('scores', {
      studentId: submission.studentId,
      studentName: submission.studentName,
      classId: submission.classId,
      subjectId: submission.subjectId || 'sub_s',
      submissionId: submission.id,
      projectScore: submission.type === 'project' ? nextScore : 0,
      challengeScore: submission.type === 'challenge' ? nextScore : 0,
      score: nextScore,
      maxScore,
      completedProjects: submission.type === 'project' ? 1 : 0,
      history: [0.7, 0.8, 0.85, 0.92, 1].map((r) => Math.round(nextScore * r)),
      badge: nextScore >= 90 ? 'Tiên phong STEM' : 'Học sinh tích cực',
      feedback: feedbackText || 'Hoàn thành tốt yêu cầu STEM.',
      gradedBy: 'usr_02',
      updatedAt: new Date().toISOString()
    });
  }

  const updatedScores = await getAll('scores');
  const rankedScores = rankScores(updatedScores);
  await Promise.all(rankedScores.map((score, index) => (
    Number(score.rank) === index + 1 ? Promise.resolve() : update('scores', score.id, { rank: index + 1 })
  )));
  scoresCache = rankedScores;
}

async function loadSubmissions() {
  renderState(listHost, 'loading', { title: 'Đang tải danh sách bài nộp...' });
  try {
    const [submissions, challenges, scores] = await Promise.all([
      getAll('submissions'),
      getAll('challenges'),
      getAll('scores')
    ]);
    submissionsCache = submissions;
    challengesCache = challenges;
    scoresCache = scores;
    renderSubmissions();
    const queryId = new URLSearchParams(window.location.search).get('id');
    if (queryId) {
      const target = submissionsCache.find((s) => s.id === queryId);
      if (target) openGradingModal(target);
    }
  } catch (err) {
    summaryEl.textContent = '0 bài nộp';
    renderState(listHost, 'error', {
      title: 'Không thể tải bài nộp',
      description: err.message,
      actionLabel: 'Thử lại',
      onAction: loadSubmissions
    });
  }
}

[scoreStem, scoreCreative, scorePractical].forEach((inp) => inp?.addEventListener('input', computeRubricTotal));
decisionEl?.addEventListener('change', updateDecisionButton);

fileLinkBtn?.addEventListener('click', () => {
  const isHidden = filePreviewBox.classList.toggle('is-hidden');
  fileLinkBtn.setAttribute('aria-expanded', String(!isHidden));
});

listHost?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-open-grade]');
  if (!btn) return;
  const found = submissionsCache.find((s) => s.id === btn.dataset.openGrade);
  if (found) openGradingModal(found);
});

document.getElementById('btnCloseGradingModal')?.addEventListener('click', closeGradingModal);
modalEl?.addEventListener('click', (e) => {
  if (e.target === modalEl) closeGradingModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalEl && !modalEl.classList.contains('is-hidden')) {
    closeGradingModal();
  }
});

document.getElementById('gradingForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  document.getElementById('errGradingRubric').textContent = '';
  document.getElementById('errGradingFeedback').textContent = '';
  if (!activeSubmission) return;

  const s1 = Number(scoreStem.value);
  const s2 = Number(scoreCreative.value);
  const s3 = Number(scorePractical.value);
  const decision = decisionEl.value;
  const feedback = document.getElementById('gradingFeedback').value.trim();

  if (
    !Number.isFinite(s1) || s1 < 0 || s1 > activeRubricCaps.stem ||
    !Number.isFinite(s2) || s2 < 0 || s2 > activeRubricCaps.creative ||
    !Number.isFinite(s3) || s3 < 0 || s3 > activeRubricCaps.practical
  ) {
    document.getElementById('errGradingRubric').textContent = `Điểm rubric phải nằm trong khoảng 0–${activeRubricCaps.stem}, 0–${activeRubricCaps.creative}, 0–${activeRubricCaps.practical}.`;
    return;
  }

  if (decision === 'rejected' && feedback.length < 8) {
    document.getElementById('errGradingFeedback').textContent = 'Khi từ chối bài nộp, bắt buộc ghi rõ lý do và hướng dẫn chỉnh sửa (>= 8 ký tự).';
    return;
  }

  const totalScore = s1 + s2 + s3;
  if (totalScore < 0 || totalScore > activeMaxScore) {
    document.getElementById('errGradingRubric').textContent = `Tổng điểm hợp lệ từ 0 đến ${activeMaxScore}.`;
    return;
  }

  if (submitBtnEl) submitBtnEl.disabled = true;

  try {
    const resolvedFeedback = feedback || 'Đạt yêu cầu bài tập STEM.';
    await update('submissions', activeSubmission.id, {
      status: decision,
      score: totalScore,
      maxScore: activeMaxScore,
      rubric: { stem: s1, creative: s2, practical: s3 },
      feedback: resolvedFeedback
    });

    await syncScores(activeSubmission, totalScore, activeMaxScore, decision, resolvedFeedback);

    await create('notifications', {
      userId: 'usr_02',
      category: 'submission',
      badgeText: decision === 'completed' ? 'Hoàn thành' : 'Bị từ chối',
      badgeClass: decision === 'completed' ? 'badge-completed' : 'badge-rejected',
      title: decision === 'completed'
        ? `Đã chấm ${totalScore}/${activeMaxScore} cho ${activeSubmission.studentName}`
        : `Đã từ chối bài nộp của ${activeSubmission.studentName}`,
      message: `${activeSubmission.targetTitle} · ${resolvedFeedback}`,
      actionUrl: 'teacher-leaderboard.html',
      actionLabel: 'Xem BXH',
      status: 'active',
      isRead: false
    });

    const idx = submissionsCache.findIndex((s) => s.id === activeSubmission.id);
    if (idx !== -1) {
      submissionsCache[idx] = {
        ...submissionsCache[idx],
        status: decision,
        score: totalScore,
        maxScore: activeMaxScore,
        rubric: { stem: s1, creative: s2, practical: s3 },
        feedback: resolvedFeedback
      };
    }

    closeGradingModal();
    renderSubmissions();
    refreshNavBadges();
    showToast(
      decision === 'completed'
        ? `Đã lưu ${totalScore}/${activeMaxScore}, đồng bộ BXH & gửi thông báo.`
        : 'Đã chuyển trạng thái Bị từ chối và gửi phản hồi.',
      'success'
    );
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (submitBtnEl) submitBtnEl.disabled = false;
  }
});

document.querySelectorAll('[data-status]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-status]').forEach((b) => b.classList.remove('is-active'));
    tab.classList.add('is-active');
    statusFilter = tab.dataset.status;
    renderSubmissions();
  });
});

document.querySelectorAll('[data-view-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-view-mode]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    viewMode = btn.dataset.viewMode;
    renderSubmissions();
  });
});

document.getElementById('gradingSearch')?.addEventListener('input', (e) => { searchKeyword = e.target.value.trim(); renderSubmissions(); });
document.getElementById('gradingSubjectFilter')?.addEventListener('change', (e) => { subjectFilter = e.target.value; renderSubmissions(); });
document.getElementById('gradingTypeFilter')?.addEventListener('change', (e) => { typeFilter = e.target.value; renderSubmissions(); });
document.getElementById('gradingSort')?.addEventListener('change', (e) => { sortMode = e.target.value; renderSubmissions(); });

const user = initApp({
  allowedRoles: ['teacher', 'admin'],
  pageTitle: 'Chấm điểm & Nhận xét',
  activeNav: 'teacher-grading',
  onStateChange: loadSubmissions
});
if (user) loadSubmissions();
