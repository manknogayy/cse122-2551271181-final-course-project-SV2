import { create, getAll, update } from '../api.js';
import { escapeHTML, formatDateTime, initApp, refreshNavBadges, renderState, showToast } from '../main.js';

let notificationsCache = [];
let activeFilter = 'all';
let searchKeyword = '';

const containerEl = document.getElementById('notificationContainer');
const composerCard = document.getElementById('notifyComposerCard');
const composerForm = document.getElementById('notifyComposerForm');
const toggleFormBtn = document.getElementById('btnToggleNotifyForm');

function setErr(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function renderNotifications() {
  const activeItems = notificationsCache.filter((n) => n.status !== 'archived');
  const archivedItems = notificationsCache.filter((n) => n.status === 'archived');
  const counts = {
    all: activeItems.length,
    unread: activeItems.filter((n) => !n.isRead).length,
    submission: activeItems.filter((n) => n.category === 'submission').length,
    system: activeItems.filter((n) => n.category === 'system').length,
    archived: archivedItems.length
  };
  const labels = {
    all: 'Tất cả',
    unread: 'Chưa đọc',
    submission: 'Bài nộp',
    system: 'Hệ thống',
    archived: 'Lưu trữ'
  };
  Object.entries(counts).forEach(([key, count]) => {
    const tab = document.querySelector(`[data-filter="${key}"]`);
    if (tab) tab.textContent = `${labels[key]} (${count})`;
  });

  const filtered = notificationsCache.filter((item) => {
    const isArchived = item.status === 'archived';
    const matchTab = activeFilter === 'archived'
      ? isArchived
      : !isArchived && (activeFilter === 'all' || (activeFilter === 'unread' && !item.isRead) || item.category === activeFilter);
    const q = searchKeyword.toLowerCase();
    const matchSearch = !q || item.title.toLowerCase().includes(q) || item.message.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  if (!filtered.length) {
    renderState(containerEl, 'empty', {
      title: activeFilter === 'archived' ? 'Chưa có thông báo lưu trữ' : 'Không có thông báo nào',
      description: activeFilter === 'archived'
        ? 'Các thông báo được xóa mềm (Lưu trữ) sẽ lưu tại đây.'
        : 'Tất cả bài nộp và cập nhật hệ thống đã được xử lý.'
    });
    return;
  }

  containerEl.innerHTML = `<div class="tc-notify-list">${filtered.map((item) => {
    const isArchived = item.status === 'archived';
    const canVisitAction = user?.role === 'teacher' || user?.role === 'admin' || !String(item.actionUrl || '').startsWith('teacher-');
    const actionBtn = item.actionLabel && item.actionUrl && canVisitAction && !isArchived
      ? `<a class="btn btn-primary btn-sm" href="${escapeHTML(item.actionUrl)}">${escapeHTML(item.actionLabel)}</a>`
      : '';
    const readBtn = !isArchived
      ? `<button type="button" class="btn btn-ghost btn-sm" data-toggle-read="${escapeHTML(item.id)}">${item.isRead ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}</button>`
      : '';
    const archiveBtn = `<button type="button" class="btn ${isArchived ? 'btn-secondary' : 'btn-ghost'} btn-sm" data-archive-notify="${escapeHTML(item.id)}">${isArchived ? 'Khôi phục' : 'Lưu trữ'}</button>`;
    return `
      <article class="tc-notify-item ${item.isRead || isArchived ? '' : 'is-unread'} ${isArchived ? 'is-archived' : ''}">
        <span class="tc-notify-dot" aria-label="${item.isRead ? 'Đã đọc' : 'Chưa đọc'}"></span>
        <div>
          <div class="tc-notify-head">
            <strong>${escapeHTML(item.title)}</strong>
            <span class="badge ${escapeHTML(item.badgeClass || 'badge-pending')}">${escapeHTML(item.badgeText || 'Thông báo')}</span>
          </div>
          <p class="tc-muted-copy">${escapeHTML(item.message)}</p>
          <div class="tc-inline-actions">${actionBtn}${readBtn}${archiveBtn}</div>
        </div>
        <time class="tc-notify-time">${escapeHTML(formatDateTime(item.createdAt))}</time>
      </article>
    `;
  }).join('')}</div>`;
}

async function loadNotifications() {
  renderState(containerEl, 'loading', { title: 'Đang tải danh sách thông báo...' });
  try {
    notificationsCache = await getAll('notifications');
    notificationsCache.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    renderNotifications();
  } catch (err) {
    renderState(containerEl, 'error', {
      title: 'Không thể tải thông báo',
      description: err.message,
      actionLabel: 'Thử lại',
      onAction: loadNotifications
    });
  }
}

document.querySelectorAll('[data-filter]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('is-active'));
    tab.classList.add('is-active');
    activeFilter = tab.dataset.filter;
    renderNotifications();
  });
});

document.getElementById('notifySearch')?.addEventListener('input', (e) => {
  searchKeyword = e.target.value.trim();
  renderNotifications();
});

toggleFormBtn?.addEventListener('click', () => {
  const isHidden = composerCard?.classList.toggle('is-hidden');
  toggleFormBtn.setAttribute('aria-expanded', String(!isHidden));
  if (!isHidden) {
    document.getElementById('notifyTitle')?.focus();
  }
});

document.getElementById('btnCancelNotifyForm')?.addEventListener('click', () => {
  composerForm?.reset();
  setErr('errNotifyTitle', '');
  setErr('errNotifyMessage', '');
  composerCard?.classList.add('is-hidden');
  toggleFormBtn?.setAttribute('aria-expanded', 'false');
});

composerForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  setErr('errNotifyTitle', '');
  setErr('errNotifyMessage', '');

  const title = document.getElementById('notifyTitle').value.trim();
  const category = document.getElementById('notifyCategory').value;
  const message = document.getElementById('notifyMessage').value.trim();

  let valid = true;
  if (title.length < 5) { setErr('errNotifyTitle', 'Tiêu đề tối thiểu 5 ký tự.'); valid = false; }
  if (message.length < 10) { setErr('errNotifyMessage', 'Nội dung thông báo tối thiểu 10 ký tự.'); valid = false; }
  if (!valid) return;

  const submitBtn = composerForm.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  try {
    const created = await create('notifications', {
      userId: user?.id || 'usr_02',
      category,
      badgeText: category === 'submission' ? 'Bài nộp' : 'Hệ thống',
      badgeClass: category === 'submission' ? 'badge-pending' : 'badge-success',
      title,
      message,
      actionUrl: category === 'submission' ? 'teacher-grading.html' : 'teacher-project-design.html',
      actionLabel: category === 'submission' ? 'Mở chấm bài' : 'Xem chi tiết',
      status: 'active',
      isRead: false
    });
    notificationsCache.unshift(created);
    composerForm.reset();
    composerCard?.classList.add('is-hidden');
    toggleFormBtn?.setAttribute('aria-expanded', 'false');
    renderNotifications();
    refreshNavBadges();
    showToast('Đã tạo và phát thông báo mới.', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

containerEl?.addEventListener('click', async (e) => {
  const toggleBtn = e.target.closest('[data-toggle-read]');
  if (toggleBtn) {
    const id = toggleBtn.dataset.toggleRead;
    const item = notificationsCache.find((n) => n.id === id);
    if (!item) return;
    const nextRead = !item.isRead;
    try {
      await update('notifications', id, { isRead: nextRead });
      item.isRead = nextRead;
      renderNotifications();
      refreshNavBadges();
      showToast(nextRead ? 'Đã đánh dấu thông báo đã đọc.' : 'Đã chuyển lại trạng thái chưa đọc.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
    return;
  }

  const archiveBtn = e.target.closest('[data-archive-notify]');
  if (archiveBtn) {
    const id = archiveBtn.dataset.archiveNotify;
    const item = notificationsCache.find((n) => n.id === id);
    if (!item) return;
    const nextStatus = item.status === 'archived' ? 'active' : 'archived';
    const patch = nextStatus === 'archived' ? { status: 'archived', isRead: true } : { status: 'active' };
    try {
      await update('notifications', id, patch);
      item.status = nextStatus;
      if (nextStatus === 'archived') item.isRead = true;
      renderNotifications();
      refreshNavBadges();
      showToast(nextStatus === 'archived' ? 'Đã lưu trữ thông báo (xóa mềm).' : 'Đã khôi phục thông báo.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
});

document.getElementById('btnMarkAllRead')?.addEventListener('click', async () => {
  const unread = notificationsCache.filter((n) => n.status !== 'archived' && !n.isRead);
  if (!unread.length) {
    showToast('Tất cả thông báo đã ở trạng thái đã đọc.', 'info');
    return;
  }
  try {
    await Promise.all(unread.map((n) => update('notifications', n.id, { isRead: true })));
    unread.forEach((n) => { n.isRead = true; });
    renderNotifications();
    refreshNavBadges();
    showToast('Đã đánh dấu toàn bộ thông báo đã đọc.', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
});

const user = initApp({
  allowedRoles: ['student', 'teacher', 'admin'],
  pageTitle: 'Thông báo hệ thống',
  activeNav: 'notifications',
  onStateChange: loadNotifications
});
if (user) {
  if (user.role === 'student') {
    toggleFormBtn?.classList.add('is-hidden');
  }
  loadNotifications();
}
