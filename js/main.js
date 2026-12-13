import { API_CONFIG, getAll, resetLocalDatabase } from './api.js';
import { DEFAULT_DB } from './seed-data.js';

export const BASE_PATH = window.location.pathname.includes('/pages/') ? '..' : '.';

const SESSION_KEY = 'stemquest_current_user';
const THEME_KEY = 'stemquest_theme';

const DEMO_USERS = {
  guest: { id: 'usr_guest', username: 'guest', fullName: 'Khách tham quan', role: 'guest', classId: '' },
  student: DEFAULT_DB.users.find((u) => u.username === 'student01'),
  teacher: DEFAULT_DB.users.find((u) => u.username === 'teacher01'),
  admin: DEFAULT_DB.users.find((u) => u.username === 'admin01')
};

/* Chống XSS khi render dữ liệu người dùng vào DOM */
export function escapeHTML(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getCurrentUser() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) {
    const defaultTeacher = DEMO_USERS.teacher;
    localStorage.setItem(SESSION_KEY, JSON.stringify(defaultTeacher));
    return defaultTeacher;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return DEMO_USERS.teacher;
  }
}

export function setCurrentUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function logout() {
  setCurrentUser(DEMO_USERS.guest);
  window.location.href = `${BASE_PATH}/index.html`;
}

export function applySavedTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  return saved;
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(THEME_KEY, next);
  window.dispatchEvent(new CustomEvent('stemquest:themechange', { detail: { theme: next } }));
  return next;
}

export function formatDateTime(isoString) {
  if (!isoString) return 'Vừa xong';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function getSubjectMeta(subjectId) {
  const map = {
    sub_s: { code: 'S', label: 'S · Khoa học', cls: 'badge-stem-s' },
    sub_t: { code: 'T', label: 'T · Công nghệ', cls: 'badge-stem-t' },
    sub_e: { code: 'E', label: 'E · Kỹ thuật', cls: 'badge-stem-e' },
    sub_m: { code: 'M', label: 'M · Toán học', cls: 'badge-stem-m' }
  };
  return map[subjectId] || { code: '?', label: 'Liên môn', cls: 'badge-archived' };
}

/* Hiển thị thông báo nổi Toast với aria-live="polite" */
export function showToast(message, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `tc-toast tc-toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 220);
  }, 3000);
}

/* Render nhanh 3 trạng thái Loading / Empty / Error vào vùng chứa bất kỳ */
export function renderState(container, stateType, options = {}) {
  if (!container) return;
  const title = escapeHTML(options.title || (
    stateType === 'loading' ? 'Đang tải dữ liệu...' :
    stateType === 'error' ? 'Không thể kết nối Mock API' : 'Chưa có dữ liệu phù hợp'
  ));
  const desc = escapeHTML(options.description || (
    stateType === 'loading' ? 'Đang đồng bộ từ db.json / LocalStorage.' :
    stateType === 'error' ? 'Vui lòng kiểm tra kết nối hoặc bấm Thử lại.' : 'Thay đổi bộ lọc hoặc tạo mới bản ghi.'
  ));
  const actionHtml = options.actionLabel
    ? `<button type="button" class="btn btn-secondary btn-sm" id="${escapeHTML(options.actionId || 'btnStateRetry')}">${escapeHTML(options.actionLabel)}</button>`
    : '';
  const spinner = stateType === 'loading' ? '<div class="state-spinner"></div>' : '';

  container.innerHTML = `
    <div class="state-box state-${escapeHTML(stateType)}">
      ${spinner}
      <div class="state-title">${title}</div>
      <div class="state-desc">${desc}</div>
      ${actionHtml}
    </div>
  `;

  if (options.actionLabel && typeof options.onAction === 'function') {
    const btn = container.querySelector(`#${options.actionId || 'btnStateRetry'}`);
    btn?.addEventListener('click', options.onAction);
  }
}

export async function refreshNavBadges() {
  try {
    const [projects, challenges, submissions, notifications] = await Promise.all([
      getAll('projects'),
      getAll('challenges'),
      getAll('submissions'),
      getAll('notifications')
    ]);
    const counts = {
      navCountProjects: projects.filter((p) => p.status === 'active').length,
      navCountChallenges: challenges.filter((c) => c.status === 'active').length,
      navCountGrading: submissions.filter((s) => s.status === 'pending').length,
      navCountNotify: notifications.filter((n) => !n.isRead).length,
      headerNotifyBadge: notifications.filter((n) => !n.isRead).length
    };
    Object.entries(counts).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(value);
    });
  } catch {
  }
}

function getNavGroupsByRole(role) {
  const teacherGroup = {
    label: 'Giáo viên · SV2',
    items: [
      { key: 'teacher-dashboard', href: `${BASE_PATH}/pages/teacher-dashboard.html`, label: 'Tổng quan lớp' },
      { key: 'teacher-project-design', href: `${BASE_PATH}/pages/teacher-project-design.html`, label: 'Thiết kế dự án', countId: 'navCountProjects' },
      { key: 'teacher-challenge-manage', href: `${BASE_PATH}/pages/teacher-challenge-manage.html`, label: 'Quản lý thử thách', countId: 'navCountChallenges' },
      { key: 'teacher-grading', href: `${BASE_PATH}/pages/teacher-grading.html`, label: 'Chấm điểm & Nhận xét', countId: 'navCountGrading' },
      { key: 'teacher-leaderboard', href: `${BASE_PATH}/pages/teacher-leaderboard.html`, label: 'Bảng xếp hạng lớp' }
    ]
  };
  const commonGroup = {
    label: 'Tài khoản & Thông báo',
    items: [
      { key: 'notifications', href: `${BASE_PATH}/pages/notifications.html`, label: 'Thông báo', countId: 'navCountNotify' },
      { key: 'register', href: `${BASE_PATH}/pages/register.html`, label: 'Đăng ký tài khoản' },
      { key: 'forgot-password', href: `${BASE_PATH}/pages/forgot-password.html`, label: 'Quên mật khẩu' },
      { key: 'home', href: `${BASE_PATH}/index.html`, label: 'Trang chủ hệ thống' }
    ]
  };

  if (role === 'teacher' || role === 'admin') {
    return [teacherGroup, commonGroup];
  }
  return [commonGroup];
}

function injectShell({ pageTitle, activeNav, user }) {
  const sidebarEl = document.getElementById('app-sidebar');
  const headerEl = document.getElementById('app-header');
  const footerEl = document.getElementById('app-footer');

  if (sidebarEl) {
    const groups = getNavGroupsByRole(user.role);
    sidebarEl.innerHTML = `
      <a class="app-brand" href="${BASE_PATH}/index.html">
        <span class="app-brand-mark">SQ</span>
        <span>StemQuest</span>
      </a>
      <nav aria-label="Điều hướng vai trò">
        ${groups.map((g) => `
          <div class="app-nav-group">
            <div class="app-nav-label">${escapeHTML(g.label)}</div>
            <ul class="app-nav-list">
              ${g.items.map((item) => {
                const isActive = item.key === activeNav;
                const badge = item.countId ? `<span class="app-nav-count" id="${item.countId}">0</span>` : '';
                return `<li><a class="app-nav-link ${isActive ? 'is-active' : ''}" href="${item.href}"${isActive ? ' aria-current="page"' : ''}><span>${escapeHTML(item.label)}</span>${badge}</a></li>`;
              }).join('')}
            </ul>
          </div>
        `).join('')}
      </nav>
      <div class="app-sidebar-footer">
        <div>Năm học 2026–2027</div>
        <div class="mono">CSE122 · BTL-36 · SV2</div>
      </div>
    `;
  }

  if (headerEl) {
    const initials = (user.fullName || 'GV').split(' ').slice(-1)[0].slice(0, 2).toUpperCase();
    headerEl.innerHTML = `
      <div class="app-header-left">
        <button type="button" class="btn btn-ghost btn-sm tc-mobile-menu-btn" id="btnToggleSidebar" aria-label="Mở menu">Menu</button>
        <div class="app-breadcrumb">
          <span>StemQuest</span>
          <span>/</span>
          <strong>${escapeHTML(pageTitle || 'Không gian làm việc')}</strong>
        </div>
      </div>
      <div class="app-header-actions">
        <a class="btn btn-ghost btn-sm" href="${BASE_PATH}/pages/notifications.html" aria-label="Thông báo">
          <span>Thông báo</span>
          <span class="badge badge-pending" id="headerNotifyBadge">0</span>
        </a>
        <div class="app-user-chip">
          <span class="app-avatar">${escapeHTML(initials)}</span>
          <span>${escapeHTML(user.fullName)}</span>
        </div>
      </div>
    `;

    document.getElementById('btnToggleSidebar')?.addEventListener('click', () => {
      document.getElementById('app-sidebar')?.classList.toggle('is-open');
    });
  }

  if (footerEl) {
    footerEl.innerHTML = `
      <span>StemQuest — Hệ thống hỗ trợ giảng dạy &amp; học tập STEM tích hợp</span>
      <span class="mono">Module SV2 · Giáo viên &amp; Xếp hạng</span>
    `;
  }
}

/* Thanh công cụ Demo/OBS góc dưới phải phục vụ chuyển Role, Dark Mode & giả lập trạng thái */
export function mountDemoBar({ onStateChange } = {}) {
  if (document.getElementById('sqDemoBar')) return;
  const user = getCurrentUser();
  const bar = document.createElement('aside');
  bar.id = 'sqDemoBar';
  bar.className = 'tc-demo-bar';
  bar.setAttribute('aria-label', 'Thanh công cụ kiểm thử OBS');
  bar.innerHTML = `
    <div class="tc-demo-bar-head">
      <span class="mono">OBS / DEV BAR</span>
      <button type="button" class="btn btn-ghost btn-sm" id="btnCollapseDemoBar" aria-label="Thu gọn thanh công cụ">Thu gọn</button>
    </div>
    <div class="tc-demo-bar-body" id="sqDemoBarBody">
      <label class="tc-demo-label">
        <span>Vai trò:</span>
        <select class="form-control tc-dev-select" id="demoRoleSelect">
          <option value="teacher" ${user.role === 'teacher' ? 'selected' : ''}>Giáo viên (SV2)</option>
          <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Quản trị viên</option>
          <option value="student" ${user.role === 'student' ? 'selected' : ''}>Học sinh</option>
          <option value="guest" ${user.role === 'guest' ? 'selected' : ''}>Khách</option>
        </select>
      </label>
      <label class="tc-demo-label">
        <span>Trạng thái API:</span>
        <select class="form-control tc-dev-select" id="demoStateSelect">
          <option value="normal">Bình thường</option>
          <option value="loading">Loading (900ms)</option>
          <option value="empty">Empty (Rỗng)</option>
          <option value="error">Error (Lỗi mạng)</option>
        </select>
      </label>
      <div class="tc-demo-actions">
        <button type="button" class="btn btn-secondary btn-sm" id="demoThemeBtn">Sáng / Tối</button>
        <button type="button" class="btn btn-secondary btn-sm" id="demoResetBtn">Reset DB</button>
      </div>
    </div>
  `;
  document.body.appendChild(bar);

  document.getElementById('btnCollapseDemoBar')?.addEventListener('click', (e) => {
    const body = document.getElementById('sqDemoBarBody');
    const collapsed = body.classList.toggle('is-hidden');
    e.currentTarget.textContent = collapsed ? 'Mở' : 'Thu gọn';
  });

  document.getElementById('demoRoleSelect')?.addEventListener('change', (e) => {
    const chosen = DEMO_USERS[e.target.value] || DEMO_USERS.teacher;
    setCurrentUser(chosen);
    window.location.reload();
  });

  document.getElementById('demoStateSelect')?.addEventListener('change', (e) => {
    const mode = e.target.value;
    API_CONFIG.delayMs = mode === 'loading' ? 900 : 0;
    API_CONFIG.forceEmpty = mode === 'empty';
    API_CONFIG.forceError = mode === 'error';
    if (typeof onStateChange === 'function') onStateChange();
  });

  document.getElementById('demoThemeBtn')?.addEventListener('click', () => {
    const next = toggleTheme();
    showToast(next === 'dark' ? 'Đã bật chế độ Tối' : 'Đã bật chế độ Sáng', 'info');
  });

  document.getElementById('demoResetBtn')?.addEventListener('click', () => {
    resetLocalDatabase();
    API_CONFIG.delayMs = 0;
    API_CONFIG.forceEmpty = false;
    API_CONFIG.forceError = false;
    const stateSel = document.getElementById('demoStateSelect');
    if (stateSel) stateSel.value = 'normal';
    showToast('Đã khôi phục dữ liệu mẫu gốc (11 thực thể).', 'success');
    if (typeof onStateChange === 'function') onStateChange();
    refreshNavBadges();
  });
}

/* Khởi tạo ứng dụng: kiểm tra Role Guard, bơm Shell động và gắn Demo Bar */
export function initApp({ allowedRoles = [], pageTitle = '', activeNav = '', onStateChange } = {}) {
  applySavedTheme();
  const user = getCurrentUser();

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    window.location.href = `${BASE_PATH}/pages/403.html`;
    return null;
  }

  injectShell({ pageTitle, activeNav, user });
  mountDemoBar({ onStateChange });
  refreshNavBadges();
  return user;
}
