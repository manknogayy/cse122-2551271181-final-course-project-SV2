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

/* Vẽ biểu đồ cột, thanh ngang hoặc đường tiến bộ xếp hạng lớp bằng Canvas 2D thuần (SV2) */
export function drawLeaderboardChart(canvas, scoreList, mode = 'bar') {
  if (!canvas) return;
  const p = getThemePalette();
  const parentW = canvas.parentElement ? Math.max(220, canvas.parentElement.clientWidth - 34) : 880;
  const width = Math.min(960, parentW);
  const isCompact = width < 520;
  const height = mode === 'hbar' ? Math.max(240, 56 + scoreList.length * 48) : 320;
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

  const maxScore = Math.max(300, ...scoreList.map((s) => Number(s.score) || 0));

  if (mode === 'hbar') {
    const labelW = isCompact ? 105 : 175;
    const rightPad = isCompact ? 56 : 78;
    const topPad = 24;
    const rowH = 44;
    const barAreaW = Math.max(80, width - labelW - rightPad);

    scoreList.forEach((item, idx) => {
      const y = topPad + idx * rowH;
      const totalVal = Number(item.score) || 0;
      const projVal = Number(item.projectScore) || Math.round(totalVal * 0.62);
      const totalW = (totalVal / maxScore) * barAreaW;
      const projW = (projVal / maxScore) * barAreaW;

      ctx.fillStyle = p.textMain;
      ctx.font = isCompact ? '600 11px Inter, sans-serif' : '600 12px Inter, sans-serif';
      ctx.textAlign = 'left';
      const displayName = isCompact
        ? `#${idx + 1} ${item.studentName.split(' ').slice(-2).join(' ')}`
        : `#${String(idx + 1).padStart(2, '0')} ${item.studentName}`;
      ctx.fillText(displayName, 12, y + 14);

      ctx.fillStyle = p.border;
      ctx.fillRect(labelW, y + 3, barAreaW, 12);
      ctx.fillStyle = p.primary;
      ctx.fillRect(labelW, y + 3, totalW, 12);

      ctx.fillStyle = p.border;
      ctx.fillRect(labelW, y + 19, barAreaW, 7);
      ctx.fillStyle = p.stemS;
      ctx.fillRect(labelW, y + 19, projW, 7);

      ctx.fillStyle = p.textMain;
      ctx.font = '600 11px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${totalVal} đ`, width - 12, y + 14);
    });
    return;
  }

  const pad = { top: mode === 'line' ? 48 : 32, right: isCompact ? 14 : 24, bottom: 56, left: isCompact ? 38 : 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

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
    ctx.fillText(String(val), pad.left - 8, y + 4);
  }

  if (mode === 'line') {
    const weeks = isCompact ? ['T1', 'T2', 'T3', 'T4', 'T5'] : ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4', 'Tuần 5'];
    const colors = [p.primary, p.stemS, p.stemE, '#8B5CF6', '#0EA5E9'];
    const xStep = plotW / (weeks.length - 1);

    // Chú thích tên học sinh theo màu đường ở phía trên biểu đồ
    let legendX = pad.left;
    let legendY = 18;
    ctx.font = '600 11px Inter, sans-serif';
    ctx.textAlign = 'left';
    scoreList.slice(0, 5).forEach((item, sIdx) => {
      const color = colors[sIdx % colors.length];
      const shortName = item.studentName.split(' ').slice(-2).join(' ');
      const itemW = ctx.measureText(shortName).width + 24;
      if (legendX + itemW > width - 12) {
        legendX = pad.left;
        legendY += 16;
      }
      ctx.fillStyle = color;
      ctx.fillRect(legendX, legendY - 8, 10, 10);
      ctx.fillStyle = p.textMain;
      ctx.fillText(shortName, legendX + 14, legendY);
      legendX += itemW;
    });

    ctx.textAlign = 'center';
    ctx.font = '500 11px JetBrains Mono, monospace';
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
    });
    return;
  }

  const slotW = plotW / scoreList.length;
  const barW = Math.max(10, Math.min(72, slotW * 0.62) / 2 - 2);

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
    ctx.font = isCompact ? '600 10px JetBrains Mono, monospace' : '600 11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(totalVal), cx - barW / 2 - 2, pad.top + plotH - totalH - 6);

    const shortLabel = isCompact
      ? item.studentName.split(' ').slice(-1)[0]
      : item.studentName.split(' ').slice(-2).join(' ');
    ctx.font = isCompact ? '500 10px Inter, sans-serif' : '500 12px Inter, sans-serif';
    ctx.fillText(shortLabel, cx, pad.top + plotH + 20);
    ctx.fillStyle = p.textMuted;
    ctx.font = '500 10px JetBrains Mono, monospace';
    ctx.fillText(isCompact ? `#${idx + 1}` : `#${String(idx + 1).padStart(2, '0')} · ${item.classId}`, cx, pad.top + plotH + 36);
  });
}
