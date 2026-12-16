import { create, getAll, update } from '../api.js';
import { rankScores } from '../leaderboard.js';
import { escapeHTML, formatDateTime, initApp, refreshNavBadges, renderState, showToast } from '../main.js';

let submissionsCache = [];
let activeSubmission = null;
let statusFilter = 'all';
let typeFilter = 'all';
let searchKeyword = '';
let viewMode = 'table';

const STATUS_META = {
  pending: { text: 'Đang chờ', cls: 'badge-pending' },
  completed: { text: 'Hoàn thành', cls: 'badge-completed' },
  rejected: { text: 'Bị từ chối', cls: 'badge-rejected' }
};

const MAX_TOTAL_SCORE = 100;
const listHost = document.getElementById('gradingListHost');
const summaryEl = document.getElementById('gradingSummary');
const modalEl = document.getElementById('gradingModal');
const filePreviewBox = document.getElementById('modalFilePreviewBox');
const fileLinkBtn = document.getElementById('modalFileLink');
const scoreStem = document.getElementById('scoreStem');
const scoreCreative = document.getElementById('scoreCreative');
const scorePractical = document.getElementById('scorePractical');
const totalEl = document.getElementById('rubricTotalScore');

function computeRubricTotal() {
  const total = (Number(scoreStem.value) || 0) + (Number(scoreCreative.value) || 0) + (Number(scorePractical.value) || 0);
  totalEl.textContent = `${total} / ${MAX_TOTAL_SCORE}`;
  return total;
}

function updateTabCounters() {
  const labels = { all: 'Tất cả', pending: 'Đang chờ', completed: 'Hoàn thành', rejected: 'Bị từ chối' };
  const counts = {
    all: submissionsCache.length,
    pending: submissionsCache.filter((s) => s.status === 'pending').length,
    completed: submissionsCache.filter((s) => s.status === 'completed').length,
    rejected: submissionsCache.filter((s) => s.status === 'rejected').length
  };
  Object.keys(counts).forEach((key) => {
    const tab = document.querySelector(`[data-status="${key}"]`);
    if (tab) tab.textContent = `${labels[key]} (${counts[key]})`;
  });
}

function renderSubmissions() {
  updateTabCounters();
  const filtered = submissionsCache.filter((item) => {
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchType = typeFilter === 'all' || item.type === typeFilter;
    const q = searchKeyword.toLowerCase();
    const matchQuery = !q || item.studentName.toLowerCase().includes(q) || item.targetTitle.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
    return matchStatus && matchType && matchQuery;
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
      const scoreText = typeof item.score === 'number' ? `${item.score} / 100` : 'Chưa chấm';
      return `
        <article class="tc-project-card">
          <div class="tc-project-head">
            <div>
              <div class="mono form-hint">${escapeHTML(item.id.toUpperCase())} · ${escapeHTML(item.classId)}</div>
              <h3 class="tc-project-title">${escapeHTML(item.studentName)}</h3>
            </div>
            <span class="badge ${st.cls}">${st.text}</span>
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
        <thead>
          <tr>
            <th>Học sinh</th>
            <th>Bài nộp</th>
            <th>Loại</th>
            <th>Thời gian</th>
            <th>Trạng thái</th>
            <th>Điểm</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map((item) => {
            const st = STATUS_META[item.status] || STATUS_META.pending;
            const scoreText = typeof item.score === 'number' ? `${item.score} / 100` : '— / 100';
            return `
              <tr>
                <td data-label="Học sinh"><strong>${escapeHTML(item.studentName)}</strong><div class="form-hint">${escapeHTML(item.classId)} · ${escapeHTML(item.id.toUpperCase())}</div></td>
                <td data-label="Bài nộp">${escapeHTML(item.targetTitle)}</td>
                <td data-label="Loại"><span class="badge ${item.type === 'project' ? 'badge-stem-s' : 'badge-stem-t'}">${item.type === 'project' ? 'Dự án' : 'Thử thách'}</span></td>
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
  const st = STATUS_META[submission.status] || STATUS_META.pending;
  document.getElementById('modalSubmCode').textContent = `${submission.id.toUpperCase()} · ${submission.classId}`;
  const stEl = document.getElementById('modalSubmStatus');
  stEl.textContent = st.text;
  stEl.className = `badge ${st.cls}`;
  document.getElementById('modalStudentInfo').textContent = `${submission.studentName} — ${submission.targetTitle}`;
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

  const rubric = submission.rubric || { stem: 34, creative: 25, practical: 26 };
  scoreStem.value = rubric.stem;
  scoreCreative.value = rubric.creative;
  scorePractical.value = rubric.practical;
  document.getElementById('gradingDecision').value = submission.status === 'rejected' ? 'rejected' : 'completed';
  document.getElementById('gradingFeedback').value = submission.feedback || '';
  document.getElementById('errGradingRubric').textContent = '';
  document.getElementById('errGradingFeedback').textContent = '';

  computeRubricTotal();
  modalEl.classList.remove('is-hidden');
}

function closeGradingModal() {
  modalEl.classList.add('is-hidden');
  filePreviewBox?.classList.add('is-hidden');
  activeSubmission = null;
}

/* Đồng bộ điểm mới chấm từ submissions sang thực thể scores */
async function syncScores(submission, newScore, decision, feedbackText) {
  const scores = await getAll('scores');
  const existing = scores.find((s) => s.studentId === submission.studentId);
  const previousScore = submission.status === 'completed' ? Number(submission.score) || 0 : 0;
  const nextScore = decision === 'completed' ? newScore : 0;
  const delta = nextScore - previousScore;
  const projectCountDelta = submission.type === 'project'
    ? Number(decision === 'completed') - Number(submission.status === 'completed')
    : 0;

  if (existing) {
    if (delta !== 0 || projectCountDelta !== 0) {
      const nextProject = Math.max(0, (Number(existing.projectScore) || 0) + (submission.type === 'project' ? delta : 0));
      const nextChallenge = Math.max(0, (Number(existing.challengeScore) || 0) + (submission.type === 'challenge' ? delta : 0));
      const nextTotal = Math.max(0, (Number(existing.score) || 0) + delta);
      const completedProjects = Math.max(0, (Number(existing.completedProjects) || 0) + projectCountDelta);
      const history = Array.isArray(existing.history) ? [...existing.history.slice(1), nextTotal] : [nextTotal];
      const badge = nextTotal >= 250 ? 'Nhà phát minh STEM' : nextTotal >= 220 ? 'Chuyên gia giải pháp' : 'Đang bứt phá';
      await update('scores', existing.id, {
        submissionId: submission.id,
        projectScore: nextProject,
        challengeScore: nextChallenge,
        score: nextTotal,
        completedProjects,
        history,
        badge,
        feedback: feedbackText || existing.feedback || 'Đã cập nhật điểm đánh giá.',
        updatedAt: new Date().toISOString()
      });
    }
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
      completedProjects: submission.type === 'project' ? 1 : 0,
      history: [0.7, 0.8, 0.85, 0.92, 1].map((r) => Math.round(nextScore * r)),
      badge: 'Học sinh tích cực',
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
}

async function loadSubmissions() {
  renderState(listHost, 'loading', { title: 'Đang tải danh sách bài nộp...' });
  try {
    submissionsCache = await getAll('submissions');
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
  const decision = document.getElementById('gradingDecision').value;
  const feedback = document.getElementById('gradingFeedback').value.trim();

  if (
    !Number.isFinite(s1) || s1 < 0 || s1 > 40 ||
    !Number.isFinite(s2) || s2 < 0 || s2 > 30 ||
    !Number.isFinite(s3) || s3 < 0 || s3 > 30
  ) {
    document.getElementById('errGradingRubric').textContent = 'Điểm rubric phải nằm trong khoảng 0–40, 0–30, 0–30.';
    return;
  }

  if (decision === 'rejected' && feedback.length < 8) {
    document.getElementById('errGradingFeedback').textContent = 'Khi từ chối bài nộp, bắt buộc ghi rõ lý do và hướng dẫn chỉnh sửa (>= 8 ký tự).';
    return;
  }

  const totalScore = s1 + s2 + s3;
  if (totalScore < 0 || totalScore > MAX_TOTAL_SCORE) {
    document.getElementById('errGradingRubric').textContent = `Tổng điểm hợp lệ từ 0 đến ${MAX_TOTAL_SCORE}.`;
    return;
  }

  const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  try {
    const resolvedFeedback = feedback || 'Đạt yêu cầu bài tập STEM.';
    await update('submissions', activeSubmission.id, {
      status: decision,
      score: totalScore,
      rubric: { stem: s1, creative: s2, practical: s3 },
      feedback: resolvedFeedback
    });

    await syncScores(activeSubmission, totalScore, decision, resolvedFeedback);

    await create('notifications', {
      userId: 'usr_02',
      category: 'submission',
      badgeText: decision === 'completed' ? 'Hoàn thành' : 'Bị từ chối',
      badgeClass: decision === 'completed' ? 'badge-completed' : 'badge-rejected',
      title: `Đã chấm ${totalScore}/${MAX_TOTAL_SCORE} cho ${activeSubmission.studentName}`,
      message: `${activeSubmission.targetTitle} · ${feedback || 'Đã đồng bộ sang bảng xếp hạng.'}`,
      actionUrl: 'teacher-leaderboard.html',
      actionLabel: 'Xem BXH',
      isRead: false
    });

    const idx = submissionsCache.findIndex((s) => s.id === activeSubmission.id);
    if (idx !== -1) {
      submissionsCache[idx] = {
        ...submissionsCache[idx],
        status: decision,
        score: totalScore,
        rubric: { stem: s1, creative: s2, practical: s3 },
        feedback: resolvedFeedback
      };
    }

    closeGradingModal();
    renderSubmissions();
    refreshNavBadges();
    showToast(
      decision === 'completed'
        ? `Đã lưu ${totalScore}/${MAX_TOTAL_SCORE}, đồng bộ BXH & gửi thông báo.`
        : 'Đã chuyển trạng thái Bị từ chối và gửi phản hồi.',
      'success'
    );
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (submitBtn) submitBtn.disabled = false;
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
document.getElementById('gradingTypeFilter')?.addEventListener('change', (e) => { typeFilter = e.target.value; renderSubmissions(); });

const user = initApp({
  allowedRoles: ['teacher', 'admin'],
  pageTitle: 'Chấm điểm & Nhận xét',
  activeNav: 'teacher-grading',
  onStateChange: loadSubmissions
});
if (user) loadSubmissions();
