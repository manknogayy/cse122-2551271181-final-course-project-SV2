import { DEFAULT_DB } from './seed-data.js';

const STORAGE_KEY = 'stemquest_db_v1';

export const API_CONFIG = {
  baseUrl: 'http://localhost:3000',
  timeoutMs: 800,
  delayMs: 0,
  forceError: false,
  forceEmpty: false
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function readLocalDb() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = clone(DEFAULT_DB);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(raw);
  } catch {
    const fallback = clone(DEFAULT_DB);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  }
}

function writeLocalDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function generateId(resource) {
  const prefixes = {
    users: 'usr',
    subjects: 'sub',
    projects: 'prj',
    tasks: 'tsk',
    challenges: 'chl',
    submissions: 'subm',
    scores: 'scr',
    feedbacks: 'fb',
    notifications: 'noti',
    badges: 'bdg'
  };
  return `${prefixes[resource] || 'rec'}_${Date.now().toString(36)}_${Math.floor(Math.random() * 90 + 10)}`;
}

/* Lấy danh sách bản ghi, tự động fallback sang LocalStorage khi JSON Server tắt */
export async function getAll(resource, filters = {}) {
  if (API_CONFIG.delayMs > 0) await wait(API_CONFIG.delayMs);
  if (API_CONFIG.forceError) throw new Error('Mô phỏng lỗi kết nối Mock API.');
  if (API_CONFIG.forceEmpty) return [];

  try {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'all') params.set(k, v);
    });
    const qs = params.toString() ? `?${params.toString()}` : '';
    const data = await fetchWithTimeout(`${API_CONFIG.baseUrl}/${resource}${qs}`);
    return Array.isArray(data) ? data : [];
  } catch {
    const db = readLocalDb();
    const list = Array.isArray(db[resource]) ? db[resource] : [];
    const entries = Object.entries(filters).filter(([, v]) => v !== undefined && v !== '' && v !== 'all');
    if (!entries.length) return list;
    return list.filter((item) => entries.every(([k, v]) => String(item[k]) === String(v)));
  }
}

/* Lấy chi tiết 1 bản ghi theo ID chuỗi */
export async function getById(resource, id) {
  if (API_CONFIG.delayMs > 0) await wait(API_CONFIG.delayMs);
  if (API_CONFIG.forceError) throw new Error('Mô phỏng lỗi kết nối Mock API.');

  try {
    return await fetchWithTimeout(`${API_CONFIG.baseUrl}/${resource}/${encodeURIComponent(id)}`);
  } catch {
    const db = readLocalDb();
    const list = Array.isArray(db[resource]) ? db[resource] : [];
    return list.find((item) => item.id === id) || null;
  }
}

/* Tạo mới bản ghi với ID chuỗi có tiền tố */
export async function create(resource, payload) {
  if (API_CONFIG.delayMs > 0) await wait(API_CONFIG.delayMs);
  if (API_CONFIG.forceError) throw new Error('Không thể tạo mới dữ liệu do lỗi API.');

  const record = {
    id: payload.id || generateId(resource),
    ...payload,
    createdAt: payload.createdAt || new Date().toISOString()
  };

  try {
    return await fetchWithTimeout(`${API_CONFIG.baseUrl}/${resource}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    });
  } catch {
    const db = readLocalDb();
    if (!Array.isArray(db[resource])) db[resource] = [];
    db[resource].unshift(record);
    writeLocalDb(db);
    return record;
  }
}

/* Cập nhật từng phần bản ghi bằng PATCH */
export async function update(resource, id, payload) {
  if (API_CONFIG.delayMs > 0) await wait(API_CONFIG.delayMs);
  if (API_CONFIG.forceError) throw new Error('Không thể cập nhật dữ liệu do lỗi API.');

  try {
    return await fetchWithTimeout(`${API_CONFIG.baseUrl}/${resource}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch {
    const db = readLocalDb();
    const list = Array.isArray(db[resource]) ? db[resource] : [];
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) throw new Error(`Không tìm thấy bản ghi ${id}.`);
    list[idx] = { ...list[idx], ...payload };
    writeLocalDb(db);
    return list[idx];
  }
}

/* Xóa mềm dữ liệu nghiệp vụ bằng cách đổi status (archived / disabled) */
export async function softDelete(resource, id, nextStatus = 'archived') {
  return update(resource, id, { status: nextStatus });
}

export async function removeHard(resource, id) {
  try {
    await fetchWithTimeout(`${API_CONFIG.baseUrl}/${resource}/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return true;
  } catch {
    const db = readLocalDb();
    db[resource] = (db[resource] || []).filter((item) => item.id !== id);
    writeLocalDb(db);
    return true;
  }
}

/* Khôi phục toàn bộ LocalStorage về dữ liệu mẫu gốc */
export function resetLocalDatabase() {
  const fresh = clone(DEFAULT_DB);
  writeLocalDb(fresh);
  return fresh;
}
