function getThemePalette() {
  const s = getComputedStyle(document.documentElement);
  return {
    bg: s.getPropertyValue('--bg-body').trim() || '#F9F8F4',
    surface: s.getPropertyValue('--bg-surface').trim() || '#FFFFFF',
    border: s.getPropertyValue('--border-color').trim() || '#E5E3DC',
    textMain: s.getPropertyValue('--text-main').trim() || '#18191B',
    textMuted: s.getPropertyValue('--text-muted').trim() || '#5C6066',
    primary: s.getPropertyValue('--primary').trim() || '#1D5BFF',
    stemS: s.getPropertyValue('--stem-s').trim() || '#10B981',
    stemE: s.getPropertyValue('--stem-e').trim() || '#F97316'
  };
}

function setupRetinaCanvas(canvas, width, height) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function rankScores(scoreList) {
  return [...scoreList].sort((a, b) => (
    (Number(b.score) || 0) - (Number(a.score) || 0) ||
    String(a.studentName || '').localeCompare(String(b.studentName || ''), 'vi')
  ));
}

export function getStudentRank(scoreList, studentId) {
  const index = rankScores(scoreList).findIndex((item) => item.studentId === studentId);
  return index < 0 ? null : index + 1;
}

/* Vẽ vòng tròn tiến độ học tập dùng chung cho student-dashboard.html (SV1) */
export function drawProgressRing(canvas, percent, label = 'Tiến độ') {
  if (!canvas) return;
  const p = getThemePalette();
  const size = 180;
  const ctx = setupRetinaCanvas(canvas, size, size);
  const safePercent = Math.max(0, Math.min(100, Number(percent) || 0));
  const c = size / 2;
  const r = 66;

  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 12;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(c, c, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * safePercent) / 100);
  ctx.strokeStyle = p.primary;
  ctx.lineWidth = 12;
  ctx.lineCap = 'butt';
  ctx.stroke();

  ctx.fillStyle = p.textMain;
  ctx.font = '700 26px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${safePercent}%`, c, c + 4);

  ctx.fillStyle = p.textMuted;
  ctx.font = '500 12px Inter, sans-serif';
  ctx.fillText(label, c, c + 24);
}

/* Vẽ biểu đồ cột hoặc đường tiến bộ xếp hạng lớp bằng Canvas 2D thuần (SV2) */
export function drawLeaderboardChart(canvas, scoreList, mode = 'bar') {
  if (!canvas) return;
  const p = getThemePalette();
  const parentW = canvas.parentElement ? Math.max(280, canvas.parentElement.clientWidth - 36) : 880;
  const width = Math.min(960, parentW);
  const height = 320;
  const ctx = setupRetinaCanvas(canvas, width, height);

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, width, height);

  if (!scoreList || scoreList.length === 0) {
    ctx.fillStyle = p.textMuted;
    ctx.font = '500 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Chưa có dữ liệu điểm số để vẽ biểu đồ', width / 2, height / 2);
    return;
  }

  const pad = { top: 32, right: 24, bottom: 56, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxScore = Math.max(300, ...scoreList.map((s) => Number(s.score) || 0));

  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1;
  ctx.font = '500 11px JetBrains Mono, monospace';
  ctx.fillStyle = p.textMuted;
  ctx.textAlign = 'right';

  for (let i = 0; i <= 5; i += 1) {
    const val = Math.round((maxScore / 5) * i);
    const y = pad.top + plotH - (plotH * i) / 5;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + plotW, y);
    ctx.stroke();
    ctx.fillText(String(val), pad.left - 10, y + 4);
  }

  if (mode === 'line') {
    const weeks = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4', 'Tuần 5'];
    const colors = [p.primary, p.stemS, p.stemE, '#8B5CF6', '#0EA5E9'];
    const xStep = plotW / (weeks.length - 1);

    ctx.textAlign = 'center';
    weeks.forEach((label, idx) => {
      ctx.fillStyle = p.textMuted;
      ctx.fillText(label, pad.left + idx * xStep, pad.top + plotH + 22);
    });

    scoreList.slice(0, 5).forEach((item, sIdx) => {
      const pts = Array.isArray(item.history) && item.history.length === 5
        ? item.history
        : [0.65, 0.74, 0.83, 0.92, 1].map((r) => Math.round((Number(item.score) || 0) * r));
      const color = colors[sIdx % colors.length];

      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        const x = pad.left + idx * xStep;
        const y = pad.top + plotH - (pt / maxScore) * plotH;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      pts.forEach((pt, idx) => {
        const x = pad.left + idx * xStep;
        const y = pad.top + plotH - (pt / maxScore) * plotH;
        ctx.fillStyle = p.surface;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      const lastY = pad.top + plotH - (pts[4] / maxScore) * plotH;
      ctx.fillStyle = color;
      ctx.textAlign = 'right';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillText(item.studentName.split(' ').slice(-1)[0], pad.left + plotW - 4, lastY - 8);
    });
    return;
  }

  const slotW = plotW / scoreList.length;
  const barW = Math.max(14, Math.min(72, slotW * 0.62) / 2 - 3);

  scoreList.forEach((item, idx) => {
    const cx = pad.left + idx * slotW + slotW / 2;
    const totalVal = Number(item.score) || 0;
    const projVal = Number(item.projectScore) || Math.round(totalVal * 0.62);
    const totalH = (totalVal / maxScore) * plotH;
    const projH = (projVal / maxScore) * plotH;

    ctx.fillStyle = p.primary;
    ctx.fillRect(cx - barW - 2, pad.top + plotH - totalH, barW, totalH);
    ctx.fillStyle = p.stemS;
    ctx.fillRect(cx + 2, pad.top + plotH - projH, barW, projH);

    ctx.fillStyle = p.textMain;
    ctx.font = '600 11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(totalVal), cx - barW / 2 - 2, pad.top + plotH - totalH - 6);

    ctx.font = '500 12px Inter, sans-serif';
    ctx.fillText(item.studentName.split(' ').slice(-2).join(' '), cx, pad.top + plotH + 20);
    ctx.fillStyle = p.textMuted;
    ctx.font = '500 10px JetBrains Mono, monospace';
    ctx.fillText(`#${String(idx + 1).padStart(2, '0')} · ${item.classId}`, cx, pad.top + plotH + 36);
  });
}
