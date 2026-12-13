import { getAll } from '../api.js';
import { escapeHTML, getSubjectMeta, initApp, renderState } from '../main.js';

const STATUS_BADGE = {
  pending: { text: 'Đang chờ', cls: 'badge-pending' },
  completed: { text: 'Hoàn thành', cls: 'badge-completed' },
  rejected: { text: 'Bị từ chối', cls: 'badge-rejected' }
};

async function loadDashboard() {
  const stateHost = document.getElementById('dashboardStateHost');
  const contentHost = document.getElementById('dashboardContentHost');
  const bodyEl = document.getElementById('dashboardSubmissionsBody');
  const topEl = document.getElementById('dashboardTopLeaderboard');
  const projectsEl = document.getElementById('dashboardProjectsGrid');

  contentHost.classList.add('is-hidden');
  stateHost.classList.remove('is-hidden');
  renderState(stateHost, 'loading', { title: 'Đang tải tổng quan lớp học...' });

  try {
    const [projects, tasks, challenges, submissions, scores] = await Promise.all([
      getAll('projects'),
      getAll('tasks'),
      getAll('challenges'),
      getAll('submissions'),
      getAll('scores')
    ]);

    if (!projects.length && !submissions.length && !scores.length) {
      renderState(stateHost, 'empty', {
        title: 'Chưa có dữ liệu lớp học',
        description: 'Hãy thiết kế dự án liên môn đầu tiên hoặc nhấn Reset DB trên thanh OBS.'
      });
      return;
    }

    stateHost.classList.add('is-hidden');
    contentHost.classList.remove('is-hidden');

    const activeProjects = projects.filter((p) => p.status === 'active');
    const pendingSubs = submissions.filter((s) => s.status === 'pending');
    const activeChallenges = challenges.filter((c) => c.status === 'active');
    const gradedSubs = submissions.filter((s) => typeof s.score === 'number');
    const avgScore = gradedSubs.length
      ? (gradedSubs.reduce((sum, s) => sum + s.score, 0) / gradedSubs.length).toFixed(1)
      : '0.0';

    document.getElementById('kpiProjects').textContent = String(activeProjects.length).padStart(2, '0');
    document.getElementById('kpiPending').textContent = String(pendingSubs.length).padStart(2, '0');
    document.getElementById('kpiChallenges').textContent = String(activeChallenges.length).padStart(2, '0');
    document.getElementById('kpiAvgScore').textContent = avgScore;

    bodyEl.innerHTML = submissions.slice(0, 5).map((item) => {
      const subMeta = getSubjectMeta(item.subjectId);
      const stMeta = STATUS_BADGE[item.status] || STATUS_BADGE.pending;
      return `
        <tr>
          <td data-label="Học sinh"><strong>${escapeHTML(item.studentName)}</strong><div class="form-hint">${escapeHTML(item.classId)}</div></td>
          <td data-label="Bài nộp">${escapeHTML(item.targetTitle)}</td>
          <td data-label="Phân môn"><span class="badge ${subMeta.cls}">${escapeHTML(subMeta.label)}</span></td>
          <td data-label="Trạng thái"><span class="badge ${stMeta.cls}">${stMeta.text}</span></td>
          <td data-label="Thao tác"><a class="btn ${item.status === 'pending' ? 'btn-primary' : 'btn-secondary'} btn-sm" href="teacher-grading.html?id=${encodeURIComponent(item.id)}">${item.status === 'pending' ? 'Chấm' : 'Xem'}</a></td>
        </tr>
      `;
    }).join('');

    const topScores = [...scores].sort((a, b) => b.score - a.score).slice(0, 4);
    topEl.innerHTML = topScores.map((s, idx) => `
      <div class="tc-top-row">
        <div>
          <span class="mono tc-rank-num ${idx === 0 ? 'is-top' : ''}">#${String(idx + 1).padStart(2, '0')}</span>
          <strong>${escapeHTML(s.studentName)}</strong>
          <span class="form-hint"> · ${escapeHTML(s.classId)}</span>
        </div>
        <span class="mono"><strong>${s.score} đ</strong></span>
      </div>
    `).join('');

    projectsEl.innerHTML = activeProjects.slice(0, 3).map((proj) => {
      const pTasks = tasks.filter((t) => t.projectId === proj.id);
      const subjectIds = [...new Set(pTasks.map((t) => t.subjectId))];
      const done = pTasks.filter((t) => t.status === 'completed').length;
      const pct = pTasks.length ? Math.round((done / pTasks.length) * 100) : 0;
      return `
        <article class="tc-project-card">
          <div class="tc-project-head">
            <strong>${escapeHTML(proj.title)}</strong>
            <span class="badge badge-success">Đang mở</span>
          </div>
          <div class="tc-stem-tags">
            ${subjectIds.map((sid) => {
              const m = getSubjectMeta(sid);
              return `<span class="badge ${m.cls}">${m.code}</span>`;
            }).join('')}
          </div>
          <div>
            <div class="tc-progress-meta">
              <span>Nhiệm vụ hoàn thành (${done}/${pTasks.length})</span>
              <span class="mono">${pct}%</span>
            </div>
            <div class="tc-progress-bar"><div class="tc-progress-fill" style="width:${pct}%;"></div></div>
          </div>
        </article>
      `;
    }).join('');
  } catch (err) {
    renderState(stateHost, 'error', {
      title: 'Không thể tải dữ liệu tổng quan',
      description: err.message,
      actionLabel: 'Thử lại',
      onAction: loadDashboard
    });
  }
}

const user = initApp({
  allowedRoles: ['teacher', 'admin'],
  pageTitle: 'Tổng quan lớp học',
  activeNav: 'teacher-dashboard',
  onStateChange: loadDashboard
});
if (user) loadDashboard();
