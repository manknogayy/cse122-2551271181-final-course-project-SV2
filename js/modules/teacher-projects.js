import { create, getAll, removeHard, softDelete, update } from '../api.js';
import { escapeHTML, getSubjectMeta, initApp, refreshNavBadges, renderState, showToast } from '../main.js';

let projectsCache = [];
let tasksCache = [];
let statusFilter = 'all';
let searchKeyword = '';

const form = document.getElementById('projectDesignForm');
const taskBuilder = document.getElementById('taskBuilderList');
const listContainer = document.getElementById('projectListContainer');
const modeBadge = document.getElementById('projectFormMode');

function setErr(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function getLocalTodayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function getSelectedSubjects() {
  return [...document.querySelectorAll('#projectSubjectsGroup input[name="projectSubject[]"]:checked')]
    .map((el) => el.value);
}

function setSelectedSubjects(subjectIds = []) {
  const set = new Set(subjectIds);
  document.querySelectorAll('#projectSubjectsGroup input[name="projectSubject[]"]').forEach((el) => {
    el.checked = set.has(el.value);
  });
}

function buildTaskRow(task = { title: '', subjectId: 'sub_s', phase: 1 }) {
  return `
    <div class="tc-task-row" data-task-id="${escapeHTML(task.id || '')}" data-task-status="${escapeHTML(task.status || 'pending')}" data-task-assigned="${escapeHTML(task.assignedTo || 'usr_03')}">
      <input class="form-control" type="text" name="taskTitle[]" value="${escapeHTML(task.title)}" placeholder="Mô tả nhiệm vụ liên môn..." required aria-label="Tên nhiệm vụ">
      <select class="form-control" name="taskSubject[]" aria-label="Phân môn STEM">
        <option value="sub_s" ${task.subjectId === 'sub_s' ? 'selected' : ''}>S · Khoa học</option>
        <option value="sub_t" ${task.subjectId === 'sub_t' ? 'selected' : ''}>T · Công nghệ</option>
        <option value="sub_e" ${task.subjectId === 'sub_e' ? 'selected' : ''}>E · Kỹ thuật</option>
        <option value="sub_m" ${task.subjectId === 'sub_m' ? 'selected' : ''}>M · Toán học</option>
      </select>
      <select class="form-control" name="taskPhase[]" aria-label="Giai đoạn">
        <option value="1" ${Number(task.phase) === 1 ? 'selected' : ''}>Giai đoạn 1</option>
        <option value="2" ${Number(task.phase) === 2 ? 'selected' : ''}>Giai đoạn 2</option>
        <option value="3" ${Number(task.phase) === 3 ? 'selected' : ''}>Giai đoạn 3</option>
      </select>
      <button type="button" class="btn btn-ghost btn-sm" data-remove-task>Xóa</button>
    </div>
  `;
}

function resetForm() {
  form.reset();
  document.getElementById('projectId').value = '';
  modeBadge.textContent = 'Chế độ tạo mới';
  modeBadge.className = 'badge badge-pending';
  ['errProjectTitle', 'errProjectDesc', 'errProjectDeadline', 'errProjectSubjects', 'errProjectTasks'].forEach((id) => setErr(id, ''));
  setSelectedSubjects(['sub_s', 'sub_m']);
  taskBuilder.innerHTML = buildTaskRow({ title: '', subjectId: 'sub_s', phase: 1 }) + buildTaskRow({ title: '', subjectId: 'sub_m', phase: 2 });
}

function renderProjects() {
  const counts = {
    all: projectsCache.length,
    active: projectsCache.filter((p) => p.status === 'active').length,
    completed: projectsCache.filter((p) => p.status === 'completed').length,
    archived: projectsCache.filter((p) => p.status === 'archived').length
  };
  const labels = { all: 'Tất cả', active: 'Đang mở', completed: 'Hoàn thành', archived: 'Lưu trữ' };
  Object.entries(counts).forEach(([key, count]) => {
    const tab = document.querySelector(`[data-status="${key}"]`);
    if (tab) tab.textContent = `${labels[key]} (${count})`;
  });

  const filtered = projectsCache.filter((p) => {
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const q = searchKeyword.toLowerCase();
    const matchQuery = !q || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  if (!filtered.length) {
    renderState(listContainer, 'empty', {
      title: 'Chưa có dự án nào khớp bộ lọc',
      description: 'Sử dụng biểu mẫu bên trái để thiết kế dự án liên môn mới.'
    });
    return;
  }

  listContainer.innerHTML = `<div style="display:flex;flex-direction:column;gap:14px;">${filtered.map((proj) => {
    const pTasks = tasksCache.filter((t) => t.projectId === proj.id);
    const derivedSubjects = [...new Set([...(Array.isArray(proj.subjects) ? proj.subjects : []), ...pTasks.map((t) => t.subjectId)])];
    const isArchived = proj.status === 'archived';
    const badgeCls = isArchived ? 'badge-archived' : proj.status === 'completed' ? 'badge-completed' : 'badge-success';
    const badgeText = isArchived ? 'Đã lưu trữ' : proj.status === 'completed' ? 'Hoàn thành' : 'Đang mở';
    return `
      <article class="tc-project-card ${isArchived ? 'is-archived' : ''}">
        <div class="tc-project-head">
          <div>
            <div class="mono form-hint">${escapeHTML(proj.id.toUpperCase())} · Lớp ${escapeHTML(proj.classId || '10A1')}</div>
            <h3 class="tc-project-title">${escapeHTML(proj.title)}</h3>
          </div>
          <span class="badge ${badgeCls}">${badgeText}</span>
        </div>
        <p class="tc-muted-copy">${escapeHTML(proj.description)}</p>
        <div class="tc-stem-tags">
          ${derivedSubjects.map((sid) => {
            const m = getSubjectMeta(sid);
            return `<span class="badge ${m.cls}">${escapeHTML(m.label)}</span>`;
          }).join('')}
        </div>
        <div class="tc-card-foot">
          <span class="mono form-hint">${pTasks.length} nhiệm vụ · Hạn ${escapeHTML(proj.dueDate || '—')}</span>
          <div class="tc-inline-actions" style="margin-top:0;">
            <button type="button" class="btn btn-secondary btn-sm" data-edit-project="${escapeHTML(proj.id)}">Sửa</button>
            <button type="button" class="btn ${isArchived ? 'btn-primary' : 'btn-ghost'} btn-sm" data-archive-project="${escapeHTML(proj.id)}">
              ${isArchived ? 'Khôi phục' : 'Lưu trữ'}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('')}</div>`;
}

async function loadData() {
  renderState(listContainer, 'loading', { title: 'Đang tải danh sách dự án liên môn...' });
  try {
    const [projects, tasks] = await Promise.all([getAll('projects'), getAll('tasks')]);
    projectsCache = projects;
    tasksCache = tasks;
    renderProjects();
  } catch (err) {
    renderState(listContainer, 'error', {
      title: 'Lỗi tải danh sách dự án',
      description: err.message,
      actionLabel: 'Thử lại',
      onAction: loadData
    });
  }
}

document.getElementById('btnAddTaskRow')?.addEventListener('click', () => {
  taskBuilder.insertAdjacentHTML('beforeend', buildTaskRow());
});

taskBuilder?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove-task]');
  if (!btn) return;
  if (taskBuilder.querySelectorAll('.tc-task-row').length <= 1) {
    showToast('Dự án phải có ít nhất 1 nhiệm vụ phân môn.', 'error');
    return;
  }
  btn.closest('.tc-task-row').remove();
});

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  ['errProjectTitle', 'errProjectDesc', 'errProjectDeadline', 'errProjectSubjects', 'errProjectTasks'].forEach((id) => setErr(id, ''));

  const id = document.getElementById('projectId').value.trim();
  const title = document.getElementById('projectTitle').value.trim();
  const description = document.getElementById('projectDesc').value.trim();
  const classId = document.getElementById('projectClass').value;
  const dueDate = document.getElementById('projectDeadline').value;
  const selectedSubjects = getSelectedSubjects();

  const collectedTasks = [...taskBuilder.querySelectorAll('.tc-task-row')].map((row) => ({
    id: row.dataset.taskId || '',
    status: row.dataset.taskStatus || 'pending',
    assignedTo: row.dataset.taskAssigned || 'usr_03',
    title: row.querySelector('input[name="taskTitle[]"]').value.trim(),
    subjectId: row.querySelector('select[name="taskSubject[]"]').value,
    phase: Number(row.querySelector('select[name="taskPhase[]"]').value)
  })).filter((t) => t.title.length > 0);

  let valid = true;
  if (title.length < 5) { setErr('errProjectTitle', 'Tên dự án tối thiểu 5 ký tự.'); valid = false; }
  if (description.length < 15) { setErr('errProjectDesc', 'Mô tả mục tiêu tối thiểu 15 ký tự.'); valid = false; }
  const today = getLocalTodayIso();
  if (!dueDate || dueDate <= today) { setErr('errProjectDeadline', 'Hạn hoàn thành phải lớn hơn ngày hiện tại.'); valid = false; }
  if (!selectedSubjects.length) { setErr('errProjectSubjects', 'Chọn ít nhất 1 phân môn S–T–E–M.'); valid = false; }
  if (!collectedTasks.length) { setErr('errProjectTasks', 'Vui lòng nhập ít nhất 1 nhiệm vụ phân môn.'); valid = false; }
  if (!valid) return;

  const mergedSubjects = [...new Set([...selectedSubjects, ...collectedTasks.map((t) => t.subjectId)])];
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  try {
    const phases = [
      { phaseNumber: 1, name: 'Khảo sát & Nghiên cứu', goal: 'Tìm hiểu nguyên lý liên môn.' },
      { phaseNumber: 2, name: 'Thiết kế & Tính toán', goal: 'Lập bản vẽ và thông số kỹ thuật.' },
      { phaseNumber: 3, name: 'Chế tạo & Báo cáo', goal: 'Thử nghiệm thực tế và tổng kết.' }
    ];

    if (id) {
      await update('projects', id, { title, description, classId, dueDate, subjects: mergedSubjects });
      const oldTasks = tasksCache.filter((t) => t.projectId === id);
      const keptIds = new Set(collectedTasks.filter((t) => t.id).map((t) => t.id));
      const removedTasks = oldTasks.filter((t) => !keptIds.has(t.id));

      await Promise.all([
        ...removedTasks.map((t) => removeHard('tasks', t.id)),
        ...collectedTasks.map((t) => (
          t.id
            ? update('tasks', t.id, { title: t.title, subjectId: t.subjectId, phase: t.phase, dueDate })
            : create('tasks', { title: t.title, subjectId: t.subjectId, phase: t.phase, projectId: id, assignedTo: 'usr_03', status: 'pending', dueDate })
        ))
      ]);
      showToast(`Đã cập nhật dự án "${title}".`, 'success');
    } else {
      const created = await create('projects', { title, description, classId, dueDate, subjects: mergedSubjects, phases, teacherId: 'usr_02', status: 'active' });
      await Promise.all(collectedTasks.map((t) => create('tasks', { title: t.title, subjectId: t.subjectId, phase: t.phase, projectId: created.id, assignedTo: 'usr_03', status: 'pending', dueDate })));
      showToast(`Đã tạo dự án liên môn "${title}".`, 'success');
    }

    resetForm();
    await loadData();
    refreshNavBadges();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

listContainer?.addEventListener('click', async (e) => {
  const editBtn = e.target.closest('[data-edit-project]');
  if (editBtn) {
    const proj = projectsCache.find((p) => p.id === editBtn.dataset.editProject);
    if (!proj) return;
    document.getElementById('projectId').value = proj.id;
    document.getElementById('projectTitle').value = proj.title;
    document.getElementById('projectDesc').value = proj.description;
    document.getElementById('projectClass').value = proj.classId || '10A1';
    document.getElementById('projectDeadline').value = proj.dueDate || '';
    const pTasks = tasksCache.filter((t) => t.projectId === proj.id);
    const derived = [...new Set([...(Array.isArray(proj.subjects) ? proj.subjects : []), ...pTasks.map((t) => t.subjectId)])];
    setSelectedSubjects(derived.length ? derived : ['sub_s', 'sub_m']);
    taskBuilder.innerHTML = pTasks.length ? pTasks.map((t) => buildTaskRow(t)).join('') : buildTaskRow();
    modeBadge.textContent = `Đang sửa: ${proj.id.toUpperCase()}`;
    modeBadge.className = 'badge badge-success';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const archiveBtn = e.target.closest('[data-archive-project]');
  if (archiveBtn) {
    const proj = projectsCache.find((p) => p.id === archiveBtn.dataset.archiveProject);
    if (!proj) return;
    const nextStatus = proj.status === 'archived' ? 'active' : 'archived';
    try {
      await softDelete('projects', proj.id, nextStatus);
      showToast(nextStatus === 'archived' ? 'Đã chuyển dự án sang Lưu trữ.' : 'Đã khôi phục dự án.', 'success');
      await loadData();
      refreshNavBadges();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
});

document.getElementById('btnResetProjectForm')?.addEventListener('click', resetForm);
document.getElementById('btnCancelProjectEdit')?.addEventListener('click', resetForm);
document.querySelectorAll('[data-status]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-status]').forEach((b) => b.classList.remove('is-active'));
    tab.classList.add('is-active');
    statusFilter = tab.dataset.status;
    renderProjects();
  });
});
document.getElementById('projectSearch')?.addEventListener('input', (e) => {
  searchKeyword = e.target.value.trim();
  renderProjects();
});

const user = initApp({
  allowedRoles: ['teacher', 'admin'],
  pageTitle: 'Thiết kế dự án liên môn',
  activeNav: 'teacher-project-design',
  onStateChange: loadData
});
if (user) {
  resetForm();
  loadData();
}
