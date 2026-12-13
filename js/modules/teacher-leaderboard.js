import { getAll } from '../api.js';
import { drawLeaderboardChart, rankScores } from '../leaderboard.js';
import { escapeHTML, initApp, renderState, showToast } from '../main.js';

let scoresCache = [];
let classFilter = 'all';
let subjectFilter = 'all';
let searchKeyword = '';
let chartMode = 'bar';

const stateHost = document.getElementById('lbStateHost');
const contentHost = document.getElementById('lbContentHost');
const canvasEl = document.getElementById('leaderboardCanvas');
const podiumEl = document.getElementById('leaderboardPodium');
const tableBody = document.getElementById('leaderboardTableBody');

function getFiltered() {
  return rankScores(scoresCache
    .filter((item) => {
      const matchClass = classFilter === 'all' || item.classId === classFilter;
      const matchSub = subjectFilter === 'all' || item.subjectId === subjectFilter;
      const q = searchKeyword.toLowerCase();
      const matchSearch = !q || item.studentName.toLowerCase().includes(q) || item.classId.toLowerCase().includes(q);
      return matchClass && matchSub && matchSearch;
    }));
}

function renderAll() {
  const list = getFiltered();
  if (!list.length) {
    contentHost.classList.add('is-hidden');
    stateHost.classList.remove('is-hidden');
    renderState(stateHost, 'empty', {
      title: 'Không có dữ liệu xếp hạng phù hợp',
      description: 'Đổi bộ lọc lớp/phân môn hoặc chấm thêm bài nộp.'
    });
    return;
  }

  stateHost.classList.add('is-hidden');
  contentHost.classList.remove('is-hidden');

  podiumEl.innerHTML = list.slice(0, 3).map((item, idx) => `
    <article class="lb-podium-card ${idx === 0 ? 'is-first' : ''}">
      <span class="lb-rank-badge">HẠNG #${String(idx + 1).padStart(2, '0')}</span>
      <div>
        <h2 style="font-size:1.0625rem;">${escapeHTML(item.studentName)}</h2>
        <div class="form-hint">Lớp ${escapeHTML(item.classId)} · ${item.completedProjects || 0} dự án hoàn thành</div>
      </div>
      <div class="lb-podium-score">${item.score} <span class="lb-score-unit">điểm</span></div>
      <span class="badge ${idx === 0 ? 'badge-success' : 'badge-stem-t'}">${escapeHTML(item.badge || 'Học sinh STEM')}</span>
    </article>
  `).join('');

  tableBody.innerHTML = list.map((item, idx) => `
    <tr>
      <td data-label="Hạng" class="mono"><strong>#${String(idx + 1).padStart(2, '0')}</strong></td>
      <td data-label="Học sinh"><strong>${escapeHTML(item.studentName)}</strong></td>
      <td data-label="Lớp" class="mono">${escapeHTML(item.classId)}</td>
      <td data-label="Dự án xong" class="mono">${item.completedProjects || 0} / 4</td>
      <td data-label="Điểm dự án" class="mono">${item.projectScore || 0} đ</td>
      <td data-label="Điểm thử thách" class="mono">${item.challengeScore || 0} đ</td>
      <td data-label="Tổng điểm" class="mono"><strong>${item.score} đ</strong></td>
      <td data-label="Huy hiệu"><span class="badge ${idx === 0 ? 'badge-success' : 'badge-stem-e'}">${escapeHTML(item.badge || 'Tích cực')}</span></td>
    </tr>
  `).join('');

  drawLeaderboardChart(canvasEl, list, chartMode);
}

async function loadLeaderboard() {
  contentHost.classList.add('is-hidden');
  stateHost.classList.remove('is-hidden');
  renderState(stateHost, 'loading', { title: 'Đang tải bảng xếp hạng Canvas...' });
  try {
    scoresCache = await getAll('scores');
    renderAll();
  } catch (err) {
    renderState(stateHost, 'error', {
      title: 'Không thể tải dữ liệu xếp hạng',
      description: err.message,
      actionLabel: 'Thử lại',
      onAction: loadLeaderboard
    });
  }
}

document.getElementById('lbClassFilter')?.addEventListener('change', (e) => { classFilter = e.target.value; renderAll(); });
document.getElementById('lbSubjectFilter')?.addEventListener('change', (e) => { subjectFilter = e.target.value; renderAll(); });
document.getElementById('lbSearch')?.addEventListener('input', (e) => { searchKeyword = e.target.value.trim(); renderAll(); });

document.querySelectorAll('[data-chart]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-chart]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    chartMode = btn.dataset.chart;
    renderAll();
  });
});

document.getElementById('btnExportLeaderboard')?.addEventListener('click', () => {
  const list = getFiltered();
  if (!list.length) { showToast('Không có dữ liệu để xuất CSV.', 'error'); return; }
  const rows = [
    ['Hang', 'Hoc sinh', 'Lop', 'Diem du an', 'Diem thu thach', 'Tong diem', 'Huy hieu'],
    ...list.map((s, idx) => [idx + 1, s.studentName, s.classId, s.projectScore, s.challengeScore, s.score, s.badge])
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'stemquest-leaderboard.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Đã xuất báo cáo bảng xếp hạng CSV.', 'success');
});

window.addEventListener('resize', () => {
  if (!contentHost.classList.contains('is-hidden')) drawLeaderboardChart(canvasEl, getFiltered(), chartMode);
});
window.addEventListener('stemquest:themechange', () => {
  if (!contentHost.classList.contains('is-hidden')) drawLeaderboardChart(canvasEl, getFiltered(), chartMode);
});

const user = initApp({
  allowedRoles: ['teacher', 'admin'],
  pageTitle: 'Bảng xếp hạng lớp',
  activeNav: 'teacher-leaderboard',
  onStateChange: loadLeaderboard
});
if (user) loadLeaderboard();
