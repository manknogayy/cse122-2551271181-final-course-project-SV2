import { getAll } from '../api.js';
import { bindLeaderboardTooltip, computeClassSummary, drawLeaderboardChart, rankScores } from '../leaderboard.js';
import { escapeHTML, getSubjectMeta, initApp, renderState, showToast } from '../main.js';

let scoresCache = [];
let classFilter = 'all';
let subjectFilter = 'all';
let sortBy = 'score';
let searchKeyword = '';
let chartMode = 'bar';

const stateHost = document.getElementById('lbStateHost');
const contentHost = document.getElementById('lbContentHost');
const canvasEl = document.getElementById('leaderboardCanvas');
const tooltipEl = document.getElementById('lbCanvasTooltip');
const podiumEl = document.getElementById('leaderboardPodium');
const tableBody = document.getElementById('leaderboardTableBody');
const legendEl = document.getElementById('lbLegendBar');
const chartSubEl = document.getElementById('canvasChartSub');

function getFiltered() {
  const filtered = scoresCache.filter((item) => {
    const matchClass = classFilter === 'all' || item.classId === classFilter;
    const matchSub = subjectFilter === 'all' || item.subjectId === subjectFilter;
    const q = searchKeyword.toLowerCase();
    const matchSearch = !q
      || item.studentName.toLowerCase().includes(q)
      || item.classId.toLowerCase().includes(q)
      || String(item.badge || '').toLowerCase().includes(q);
    return matchClass && matchSub && matchSearch;
  });

  if (sortBy === 'score') return rankScores(filtered);
  return [...filtered].sort((a, b) => (
    (Number(b[sortBy]) || 0) - (Number(a[sortBy]) || 0) ||
    (Number(b.score) || 0) - (Number(a.score) || 0)
  ));
}

function updateLegendAndSummary(list) {
  const summary = computeClassSummary(list);
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText('lbStatCount', String(summary.count).padStart(2, '0'));
  setText('lbStatAvg', summary.avgScore);
  setText('lbStatTop', String(summary.topScore));
  setText('lbStatProjects', String(summary.totalProjects).padStart(2, '0'));

  if (legendEl) {
    if (chartMode === 'stem') {
      legendEl.innerHTML = `
        <span><i class="lb-legend-dot" style="background:var(--stem-s);"></i>S · Khoa học</span>
        <span><i class="lb-legend-dot" style="background:var(--stem-t);"></i>T · Công nghệ</span>
        <span><i class="lb-legend-dot" style="background:var(--stem-e);"></i>E · Kỹ thuật</span>
        <span><i class="lb-legend-dot" style="background:var(--stem-m);"></i>M · Toán học</span>
        <span><i class="lb-legend-dot" style="background:var(--primary);"></i>Điểm TB</span>
      `;
    } else if (chartMode === 'line') {
      legendEl.innerHTML = '<span><i class="lb-legend-dot" style="background:var(--primary);"></i>Tiến độ tích lũy 5 tuần (Top 5)</span>';
    } else {
      legendEl.innerHTML = `
        <span><i class="lb-legend-dot" style="background:var(--primary);"></i>Điểm tổng</span>
        <span><i class="lb-legend-dot" style="background:var(--stem-s);"></i>Điểm dự án</span>
      `;
    }
  }

  if (chartSubEl) {
    chartSubEl.textContent = chartMode === 'stem'
      ? 'Tổng điểm & trung bình theo 4 phân môn S–T–E–M · Rê chuột lên cột để xem chi tiết'
      : 'Rê chuột lên cột/điểm để xem chi tiết · Tự động sắc nét trên Retina & Dark Mode';
  }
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
  updateLegendAndSummary(list);

  podiumEl.innerHTML = list.slice(0, 3).map((item, idx) => {
    const sub = getSubjectMeta(item.subjectId);
    return `
      <article class="lb-podium-card ${idx === 0 ? 'is-first' : ''}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="lb-rank-badge">HẠNG #${String(idx + 1).padStart(2, '0')}</span>
          <span class="badge ${sub.cls}">${escapeHTML(sub.code)} · ${escapeHTML(sub.label.split('·')[1]?.trim() || 'STEM')}</span>
        </div>
        <div>
          <h2 style="font-size:1.0625rem;">${escapeHTML(item.studentName)}</h2>
          <div class="form-hint">Lớp ${escapeHTML(item.classId)} · ${item.completedProjects || 0} dự án hoàn thành</div>
        </div>
        <div class="lb-podium-score">${item.score} <span class="lb-score-unit">điểm</span></div>
        <span class="badge ${idx === 0 ? 'badge-success' : 'badge-stem-t'}">${escapeHTML(item.badge || 'Học sinh STEM')}</span>
      </article>
    `;
  }).join('');

  tableBody.innerHTML = list.map((item, idx) => {
    const sub = getSubjectMeta(item.subjectId);
    return `
      <tr>
        <td data-label="Hạng" class="mono"><strong>#${String(idx + 1).padStart(2, '0')}</strong></td>
        <td data-label="Học sinh"><strong>${escapeHTML(item.studentName)}</strong><div class="form-hint"><span class="badge ${sub.cls}">${escapeHTML(sub.label)}</span></div></td>
        <td data-label="Lớp" class="mono">${escapeHTML(item.classId)}</td>
        <td data-label="Dự án xong" class="mono">${item.completedProjects || 0} / 4</td>
        <td data-label="Điểm dự án" class="mono">${item.projectScore || 0} đ</td>
        <td data-label="Điểm thử thách" class="mono">${item.challengeScore || 0} đ</td>
        <td data-label="Tổng điểm" class="mono"><strong>${item.score} đ</strong></td>
        <td data-label="Huy hiệu"><span class="badge ${idx === 0 ? 'badge-success' : 'badge-stem-e'}">${escapeHTML(item.badge || 'Tích cực')}</span></td>
      </tr>
    `;
  }).join('');

  drawLeaderboardChart(canvasEl, list, chartMode);
  bindLeaderboardTooltip(canvasEl, tooltipEl);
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
document.getElementById('lbSortBy')?.addEventListener('change', (e) => { sortBy = e.target.value; renderAll(); });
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
    ['Hang', 'Hoc sinh', 'Lop', 'Phan mon', 'Diem du an', 'Diem thu thach', 'Tong diem', 'Huy hieu'],
    ...list.map((s, idx) => [idx + 1, s.studentName, s.classId, getSubjectMeta(s.subjectId).label, s.projectScore, s.challengeScore, s.score, s.badge])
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
