# StemQuest — Hệ thống hỗ trợ giảng dạy & học tập môn STEM tích hợp (CSE122 · BTL-36)

Dự án Website đa trang sử dụng thuần **HTML5 semantic, CSS3 (Design System Trắng ngà – Đen than – Xanh Royal) và Vanilla JavaScript (ES6 Modules)** kết hợp Mock API (`JSON Server` + Fallback `LocalStorage`).

Gói mã nguồn này tích hợp **Phần A (8 tệp lõi chuẩn toàn dự án)** cùng trọn bộ **8 màn hình & ES6 Modules của SV2 (Giáo viên + Auth + Thông báo + Bảng xếp hạng Canvas)**.

---

## 1. Hướng dẫn chạy trên VS Code

> **Lưu ý quan trọng:** KHÔNG mở trực tiếp file `.html` bằng `file://` vì trình duyệt sẽ chặn ES6 Modules (`type="module"`). Luôn mở qua **Live Server**.

1. Mở thư mục dự án bằng **VS Code**, cài extension **Live Server**.
2. Chuột phải vào `index.html` hoặc `pages/teacher-dashboard.html` → chọn **Open with Live Server**.
3. *(Tùy chọn)* Chạy Mock API JSON Server ổn định ở Terminal để đồng bộ trực tiếp vào `db.json`:
   ```bash
   npx json-server@0.17.4 --watch db.json --port 3000
   ```
   Nếu chưa bật JSON Server, `js/api.js` sẽ tự động chuyển mượt sang chế độ **LocalStorage** (nạp từ `js/seed-data.js`) sau `800ms`.

---

## 2. Tài khoản Demo cố định

| Vai trò | Tên đăng nhập | Mật khẩu | Email |
| :--- | :---: | :---: | :--- |
| **Học sinh** | `student01` | `123456` | `student01@stemquest.edu.vn` |
| **Giáo viên (SV2)** | `teacher01` | `123456` | `teacher01@stemquest.edu.vn` |
| **Quản trị viên** | `admin01` | `123456` | `admin01@stemquest.edu.vn` |

---

## 3. Phân công 24 màn hình (8 / 8 / 8) & Phạm vi SV2

| Thành viên | Nhánh Git | Danh sách 8 màn hình phụ trách |
| :--- | :--- | :--- |
| **SV1** | `feat/sv1-auth-common`<br>`feat/sv1-student-portal` | `index.html`, `pages/login.html`, `pages/403.html`, `pages/404.html`, `pages/student-dashboard.html`, `pages/student-challenge-arena.html`, `pages/student-project.html`, `pages/student-submission.html` |
| **SV2 (Gói này)** | `feat/sv2-register-notify`<br>`feat/sv2-teacher-workspace` | `pages/register.html`, `pages/forgot-password.html`, `pages/notifications.html`, `pages/teacher-dashboard.html`, `pages/teacher-project-design.html`, `pages/teacher-challenge-manage.html`, `pages/teacher-grading.html`, `pages/teacher-leaderboard.html` |
| **SV3** | `feat/sv3-core-api-visitor`<br>`feat/sv3-admin-profile` | `pages/profile.html`, `pages/settings.html`, `pages/visitor-stem-overview.html`, `pages/visitor-challenge-preview.html`, `pages/visitor-topic-feedback.html`, `pages/admin-dashboard.html`, `pages/admin-user-management.html`, `pages/admin-program-config.html` |

---

## 4. Quy ước Git & Conventional Commit (Mục 16)
- Nhánh chính: `main` → `dev` → `feat/sv2-register-notify` và `feat/sv2-teacher-workspace`.
- Mẫu commit chuẩn:
  - `feat(sv2): implement teacher grading modal and auto-sync scores`
  - `feat(sv2): draw retina canvas leaderboard in js/leaderboard.js`
  - `style(sv2): add responsive table-to-card view for teacher grading`
  - `fix(sv2): validate project deadline greater than today`
  - `docs(sv2): update README and SV2 integration notes`

---

## 5. Quản lý tiến độ dự án

- Timeline chi tiết 21 ngày, bảng Trello Card, lịch Git/PR và quy tắc trễ hạn: [docs/project-roadmap-21-days.md](./docs/project-roadmap-21-days.md)

## 6. Tạo nhánh làm việc SV2

Tạo từng nhánh độc lập từ `dev` sau khi cập nhật mã nguồn mới nhất:

```bash
git switch dev
git pull origin dev
git switch -c feat/sv2-register-notify
```

Khi bắt đầu nhóm trang Giáo viên, quay lại `dev` và tạo nhánh riêng:

```bash
git switch dev
git pull origin dev
git switch -c feat/sv2-teacher-workspace
```

Mở Pull Request từ mỗi nhánh vào `dev`; không commit trực tiếp lên `main`.
