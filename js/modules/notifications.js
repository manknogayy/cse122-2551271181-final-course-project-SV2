import { getAll, update } from '../api.js';
import { escapeHTML, formatDateTime, initApp, refreshNavBadges, renderState, showToast } from '../main.js';

let notificationsCache = [];
let activeFilter = 'all';
let searchKeyword = '';

const containerEl = document.getElementById('notificationContainer');

function renderNotifications() {
  const unread = notificationsCache.filter((n) => !n.isRead).length;
  const tabAll = document.querySelector('[data-filter="all"]');
  const tabUnread = document.querySelector('[data-filter="unread"]');
  if (tabAll) tabAll.textContent = `Tất cả (${notificationsCache.length})`;
  if (tabUnread) tabUnread.textContent = `Chưa đọc (${unread})`;

  const filtered = notificationsCache.filter((item) => {
    const matchTab = activeFilter === 'all' || (activeFilter === 'unread' && !item.isRead) || item.category === activeFilter;
    const q = searchKeyword.toLowerCase();
    const matchSearch = !q || item.title.toLowerCase().includes(q) || item.message.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  if (!filtered.length) {
    renderState(containerEl, 'empty', {
      title: 'Không có thông báo nào',
      description: 'Tất cả bài nộp và cập nhật hệ thống đã được xử lý.'
    });
    return;
  }

  containerEl.innerHTML = `<div class="tc-notify-list">${filtered.map((item) => {
    const canVisitAction = user?.role === 'teacher' || user?.role === 'admin' || !String(item.actionUrl || '').startsWith('teacher-');
    const actionBtn = item.actionLabel && item.actionUrl && canVisitAction
      ? `<a class="btn btn-primary btn-sm" href="${escapeHTML(item.actionUrl)}">${escapeHTML(item.actionLabel)}</a>`
      : '';
    const readBtn = !item.isRead
      ? `<button type="button" class="btn btn-ghost btn-sm" data-mark-read="${escapeHTML(item.id)}">Đánh dấu đã đọc</button>`
      : '';
    return `
      <article class="tc-notify-item ${item.isRead ? '' : 'is-unread'}">
        <span class="tc-notify-dot" aria-label="${item.isRead ? 'Đã đọc' : 'Chưa đọc'}"></span>
        <div>
          <div class="tc-notify-head">
            <strong>${escapeHTML(item.title)}</strong>
            <span class="badge ${escapeHTML(item.badgeClass || 'badge-pending')}">${escapeHTML(item.badgeText || 'Thông báo')}</span>
          </div>
          <p class="tc-muted-copy">${escapeHTML(item.message)}</p>
          ${actionBtn || readBtn ? `<div class="tc-inline-actions">${actionBtn}${readBtn}</div>` : ''}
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

containerEl?.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-mark-read]');
  if (!btn) return;
  const id = btn.dataset.markRead;
  try {
    await update('notifications', id, { isRead: true });
    const item = notificationsCache.find((n) => n.id === id);
    if (item) item.isRead = true;
    renderNotifications();
    refreshNavBadges();
    showToast('Đã đánh dấu thông báo đã đọc.', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('btnMarkAllRead')?.addEventListener('click', async () => {
  const unread = notificationsCache.filter((n) => !n.isRead);
  if (!unread.length) {
    showToast('Tất cả thông báo đã ở trạng thái đã đọc.', 'info');
    return;
  }
  try {
    await Promise.all(unread.map((n) => update('notifications', n.id, { isRead: true })));
    notificationsCache.forEach((n) => { n.isRead = true; });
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
if (user) loadNotifications();
