import { create, getAll, update } from '../api.js';
import { escapeHTML, getSubjectMeta, initApp, refreshNavBadges, renderState, showToast } from '../main.js';

let challengesCache = [];
let keyword = '';
let subjectFilter = 'all';
let statusFilter = 'all';

const tableHost = document.getElementById('challengeListHost');
const countLabel = document.getElementById('challengeCount');
const form = document.getElementById('challengeForm');
const formMode = document.getElementById('challengeFormMode');

function setErr(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function formatSec(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function isChallengeActive(challenge) {
  return typeof challenge.isActive === 'boolean'
    ? challenge.isActive
    : challenge.status !== 'disabled';
}

function buildQuestionRow(question = {}) {
  const options = Array.isArray(question.options) ? question.options : [];
  return `
    <fieldset class="tc-question-row">
      <legend>Câu hỏi</legend>
      <div class="form-group">
        <label class="form-label">Nội dung câu hỏi</label>
        <input class="form-control" type="text" name="questionPrompt[]" value="${escapeHTML(question.prompt || '')}" placeholder="Nhập nội dung câu hỏi..." required>
      </div>
      <div class="tc-question-options">
        ${[0, 1, 2, 3].map((index) => `
          <label class="form-group">
            <span class="form-label">Phương án ${String.fromCharCode(65 + index)}</span>
            <input class="form-control" type="text" name="questionOption${index}[]" value="${escapeHTML(options[index] || '')}" required>
          </label>
        `).join('')}
      </div>
      <div class="tc-question-row-foot">
        <label class="form-group">
          <span class="form-label">Đáp án đúng</span>
          <select class="form-control" name="questionAnswer[]">
            ${[0, 1, 2, 3].map((index) => `<option value="${index}" ${Number(question.answerIndex) === index ? 'selected' : ''}>${String.fromCharCode(65 + index)}</option>`).join('')}
          </select>
        </label>
        <button type="button" class="btn btn-ghost btn-sm" data-remove-question>Xóa câu hỏi</button>
      </div>
    </fieldset>
  `;
}

function renderChallenges() {
  const filtered = challengesCache.filter((c) => {
    const matchText = !keyword || c.title.toLowerCase().includes(keyword.toLowerCase());
    const matchSub = subjectFilter === 'all' || c.subjectId === subjectFilter;
    const matchSt = statusFilter === 'all' || (isChallengeActive(c) ? 'active' : 'disabled') === statusFilter;
    return matchText && matchSub && matchSt;
  });

  countLabel.textContent = `${String(filtered.length).padStart(2, '0')} thử thách`;

  if (!filtered.length) {
    renderState(tableHost, 'empty', {
      title: 'Không có thử thách khớp bộ lọc',
      description: 'Thay đổi điều kiện tìm kiếm hoặc tạo thử thách mới bên dưới.'
    });
    return;
  }

  tableHost.innerHTML = `
    <div class="table-wrap">
      <table class="data-table tc-grading-table">
        <thead>
          <tr>
            <th>Mã</th>
            <th>Tên thử thách</th>
            <th>Phân môn</th>
            <th>Thời gian</th>
            <th>Thang điểm</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map((item) => {
            const sub = getSubjectMeta(item.subjectId);
            const isDisabled = !isChallengeActive(item);
            const qCount = Array.isArray(item.questions) ? item.questions.length : 0;
            return `
              <tr>
                <td data-label="Mã" class="mono">${escapeHTML(item.id.toUpperCase())}</td>
                <td data-label="Tên thử thách"><strong>${escapeHTML(item.title)}</strong><div class="form-hint">4 bước giải · ${qCount} câu trắc nghiệm</div></td>
                <td data-label="Phân môn"><span class="badge ${sub.cls}">${escapeHTML(sub.label)}</span></td>
                <td data-label="Thời gian" class="mono">${formatSec(Number(item.timeLimit) || 900)}</td>
                <td data-label="Thang điểm" class="mono">${Number(item.points) || 100} đ</td>
                <td data-label="Trạng thái"><span class="badge ${isDisabled ? 'badge-disabled' : 'badge-success'}">${isDisabled ? 'Vô hiệu hóa' : 'Kích hoạt'}</span></td>
                <td data-label="Thao tác">
                  <div class="tc-inline-actions" style="margin-top:0;justify-content:flex-end;">
                    <button type="button" class="btn btn-secondary btn-sm" data-edit-challenge="${escapeHTML(item.id)}">Sửa</button>
                    <button type="button" class="btn ${isDisabled ? 'btn-primary' : 'btn-ghost'} btn-sm" data-toggle-challenge="${escapeHTML(item.id)}">
                      ${isDisabled ? 'Kích hoạt lại' : 'Vô hiệu hóa'}
                    </button>
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function resetForm() {
  form.reset();
  document.getElementById('challengeId').value = '';
  formMode.textContent = 'Chế độ tạo mới';
  formMode.className = 'badge badge-pending';
  ['errChlTitle', 'errChlTime', 'errChlPoints', 'errChlStages', 'errChlQuestions'].forEach((id) => setErr(id, ''));
  document.getElementById('chlStatus').value = 'active';
  document.getElementById('questionBuilderList').innerHTML = buildQuestionRow();
}

async function loadChallenges() {
  renderState(tableHost, 'loading', { title: 'Đang tải danh sách thử thách...' });
  try {
    challengesCache = await getAll('challenges');
    renderChallenges();
  } catch (err) {
    renderState(tableHost, 'error', {
      title: 'Lỗi tải thử thách',
      description: err.message,
      actionLabel: 'Thử lại',
      onAction: loadChallenges
    });
  }
}

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  ['errChlTitle', 'errChlTime', 'errChlPoints', 'errChlStages', 'errChlQuestions'].forEach((id) => setErr(id, ''));

  const id = document.getElementById('challengeId').value.trim();
  const title = document.getElementById('chlTitle').value.trim();
  const subjectId = document.getElementById('chlSubject').value;
  const timeLimit = Number(document.getElementById('chlTime').value);
  const points = Number(document.getElementById('chlPoints').value);
  const isActive = document.getElementById('chlStatus').value === 'active';
  const status = isActive ? 'active' : 'disabled';
  const stageNames = ['Quan sát', 'Giả thuyết', 'Thực hiện', 'Kết luận'];
  const stagePrompts = ['stage1', 'stage2', 'stage3', 'stage4'].map((sid) => document.getElementById(sid).value.trim());
  const questionRows = [...document.querySelectorAll('.tc-question-row')];
  const questions = questionRows.map((row) => ({
    prompt: row.querySelector('[name="questionPrompt[]"]').value.trim(),
    options: [0, 1, 2, 3].map((index) => row.querySelector(`[name="questionOption${index}[]"]`).value.trim()),
    answerIndex: Number(row.querySelector('[name="questionAnswer[]"]').value)
  }));

  let valid = true;
  if (title.length < 5) { setErr('errChlTitle', 'Tên thử thách tối thiểu 5 ký tự.'); valid = false; }
  if (!Number.isFinite(timeLimit) || timeLimit < 60 || timeLimit > 3600) { setErr('errChlTime', 'Thời gian từ 60 đến 3600 giây.'); valid = false; }
  if (!Number.isFinite(points) || points < 10 || points > 500) { setErr('errChlPoints', 'Điểm từ 10 đến 500.'); valid = false; }
  if (stagePrompts.some((p) => p.length < 5)) { setErr('errChlStages', 'Cần nhập đầy đủ nội dung cho cả 4 bước.'); valid = false; }
  if (!questions.length || questions.some((question) => question.prompt.length < 5 || question.options.some((option) => !option))) {
    setErr('errChlQuestions', 'Mỗi câu hỏi cần nội dung và đủ 4 phương án trả lời.');
    valid = false;
  }
  if (!valid) return;

  const existing = id ? challengesCache.find((c) => c.id === id) : null;
  const stages = stageNames.map((name, i) => ({
    name,
    prompt: stagePrompts[i],
    hint: existing?.stages?.[i]?.hint || 'Vận dụng kiến thức liên môn S–T–E–M.'
  }));
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  try {
    if (id) {
      await update('challenges', id, { title, subjectId, timeLimit, points, status, isActive, stages, questions });
      showToast(`Đã cập nhật thử thách "${title}".`, 'success');
    } else {
      await create('challenges', { title, subjectId, timeLimit, points, status, isActive, stages, questions });
      await create('notifications', {
        userId: 'usr_02',
        category: 'system',
        badgeText: isActive ? 'Thử thách mới' : 'Bản nháp',
        badgeClass: isActive ? 'badge-stem-t' : 'badge-disabled',
        title: `Tạo thử thách STEM mới: ${title}`,
        message: `Thời lượng ${formatSec(timeLimit)} · Thang điểm ${points} đ (${questions.length} câu trắc nghiệm).`,
        actionUrl: 'teacher-challenge-manage.html',
        actionLabel: 'Xem thử thách',
        isRead: false
      });
      showToast(`Đã tạo mới thử thách "${title}".`, 'success');
    }
    resetForm();
    await loadChallenges();
    refreshNavBadges();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

document.getElementById('btnAddQuestion')?.addEventListener('click', () => {
  document.getElementById('questionBuilderList').insertAdjacentHTML('beforeend', buildQuestionRow());
});

document.getElementById('questionBuilderList')?.addEventListener('click', (e) => {
  const button = e.target.closest('[data-remove-question]');
  if (!button) return;
  const list = document.getElementById('questionBuilderList');
  if (list.querySelectorAll('.tc-question-row').length <= 1) {
    showToast('Thử thách cần ít nhất một câu hỏi trắc nghiệm.', 'error');
    return;
  }
  button.closest('.tc-question-row').remove();
});

tableHost?.addEventListener('click', async (e) => {
  const editBtn = e.target.closest('[data-edit-challenge]');
  if (editBtn) {
    const item = challengesCache.find((c) => c.id === editBtn.dataset.editChallenge);
    if (!item) return;
    document.getElementById('challengeId').value = item.id;
    document.getElementById('chlTitle').value = item.title;
    document.getElementById('chlSubject').value = item.subjectId;
    document.getElementById('chlTime').value = item.timeLimit;
    document.getElementById('chlPoints').value = item.points;
    document.getElementById('chlStatus').value = isChallengeActive(item) ? 'active' : 'disabled';
    const stages = Array.isArray(item.stages) ? item.stages : [];
    ['stage1', 'stage2', 'stage3', 'stage4'].forEach((sid, idx) => {
      const st = stages[idx];
      document.getElementById(sid).value = typeof st === 'string' ? st : (st?.prompt || '');
    });
    const questions = Array.isArray(item.questions) && item.questions.length ? item.questions : [{}];
    document.getElementById('questionBuilderList').innerHTML = questions.map((question) => buildQuestionRow(question)).join('');
    formMode.textContent = `Đang sửa: ${item.id.toUpperCase()}`;
    formMode.className = 'badge badge-success';
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  const toggleBtn = e.target.closest('[data-toggle-challenge]');
  if (toggleBtn) {
    const item = challengesCache.find((c) => c.id === toggleBtn.dataset.toggleChallenge);
    if (!item) return;
    const nextIsActive = !isChallengeActive(item);
    const nextStatus = nextIsActive ? 'active' : 'disabled';
    try {
      await update('challenges', item.id, { status: nextStatus, isActive: nextIsActive });
      await create('notifications', {
        userId: 'usr_02',
        category: 'system',
        badgeText: nextIsActive ? 'Kích hoạt' : 'Vô hiệu hóa',
        badgeClass: nextIsActive ? 'badge-success' : 'badge-disabled',
        title: nextIsActive ? `Kích hoạt lại thử thách: ${item.title}` : `Đã vô hiệu hóa thử thách: ${item.title}`,
        message: nextIsActive
          ? 'Học sinh có thể truy cập và tham gia sân chơi 4 bước ngay.'
          : 'Thử thách được tạm ẩn khỏi sân chơi học sinh nhưng dữ liệu bài nộp vẫn được bảo toàn.',
        actionUrl: 'teacher-challenge-manage.html',
        actionLabel: 'Quản lý',
        isRead: false
      });
      showToast(nextIsActive ? 'Đã kích hoạt thử thách.' : 'Đã vô hiệu hóa thử thách.', 'success');
      await loadChallenges();
      refreshNavBadges();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
});

document.getElementById('btnOpenChallengeForm')?.addEventListener('click', () => {
  resetForm();
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('chlTitle').focus();
});
document.getElementById('btnResetChallengeForm')?.addEventListener('click', resetForm);
document.getElementById('challengeSearch')?.addEventListener('input', (e) => { keyword = e.target.value.trim(); renderChallenges(); });
document.getElementById('challengeSubjectFilter')?.addEventListener('change', (e) => { subjectFilter = e.target.value; renderChallenges(); });
document.getElementById('challengeStatusFilter')?.addEventListener('change', (e) => { statusFilter = e.target.value; renderChallenges(); });

const user = initApp({
  allowedRoles: ['teacher', 'admin'],
  pageTitle: 'Quản lý thử thách',
  activeNav: 'teacher-challenge-manage',
  onStateChange: loadChallenges
});
if (user) {
  resetForm();
  loadChallenges();
}
