# Danh Sách 24 Màn Hình Hệ Thống StemQuest (8 / 8 / 8)

## Nhóm SV2 (Giáo viên & Dùng chung Auth/Thông báo — Đã triển khai trong gói này)

| STT | Tệp HTML | Nhóm vai trò | Module JS | Thực thể `db.json` sử dụng | Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | `pages/register.html` | Dùng chung | `js/modules/register-reset.js` | `users` (R/C) | Hoàn thành |
| 2 | `pages/forgot-password.html` | Dùng chung | `js/modules/register-reset.js` | `users` (R/U) | Hoàn thành |
| 3 | `pages/notifications.html` | Dùng chung | `js/modules/notifications.js` | `notifications` (R/U) | Hoàn thành |
| 4 | `pages/teacher-dashboard.html` | Giáo viên | `js/modules/teacher-dashboard.js` | `projects`, `tasks`, `challenges`, `submissions`, `scores` (R) | Hoàn thành |
| 5 | `pages/teacher-project-design.html` | Giáo viên | `js/modules/teacher-projects.js` | `projects` (C/R/U/Lưu trữ), `tasks` (C/R/U/D) | Hoàn thành |
| 6 | `pages/teacher-challenge-manage.html` | Giáo viên | `js/modules/teacher-challenges.js` | `challenges` (C/R/U/Vô hiệu hóa) | Hoàn thành |
| 7 | `pages/teacher-grading.html` | Giáo viên | `js/modules/teacher-grading.js` | `submissions` (R/U), `scores` (C/R/U), `notifications` (C) | Hoàn thành |
| 8 | `pages/teacher-leaderboard.html` | Giáo viên | `js/leaderboard.js`, `js/modules/teacher-leaderboard.js` | `scores` (R) | Hoàn thành |

*(Kèm sẵn trong gói SV2: `index.html` landing page & `pages/403.html` Role Guard phục vụ kiểm thử điều hướng).*

---

## Nhóm SV1 (Học sinh & Điều hướng lõi — Ghép vào `dev` khi tích hợp nhóm)

| STT | Tệp HTML | Nhóm vai trò | Module JS dự kiến | Thực thể `db.json` |
| :---: | :--- | :--- | :--- | :--- |
| 9 | `index.html` | Dùng chung | `js/main.js` | — |
| 10 | `pages/login.html` | Dùng chung | `js/modules/auth.js` | `users` (R) |
| 11 | `pages/403.html` | Dùng chung | `js/main.js` | — |
| 12 | `pages/404.html` | Dùng chung | `js/main.js` | — |
| 13 | `pages/student-dashboard.html` | Học sinh | `js/modules/student-dashboard.js`, `js/leaderboard.js` | `projects`, `tasks`, `scores` (R) |
| 14 | `pages/student-challenge-arena.html` | Học sinh | `js/modules/student-arena.js` | `challenges` (R), `submissions` (C) |
| 15 | `pages/student-project.html` | Học sinh | `js/modules/student-project.js` | `projects` (R), `tasks` (R/U) |
| 16 | `pages/student-submission.html` | Học sinh | `js/modules/student-submission.js` | `submissions` (C/R/U) |

---

## Nhóm SV3 (Quản trị viên, Khách & Lõi hệ thống — Ghép vào `dev` khi tích hợp nhóm)

| STT | Tệp HTML | Nhóm vai trò | Module JS dự kiến | Thực thể `db.json` |
| :---: | :--- | :--- | :--- | :--- |
| 17 | `pages/profile.html` | Dùng chung | `js/modules/profile-settings.js` | `users` (R/U) |
| 18 | `pages/settings.html` | Dùng chung | `js/modules/profile-settings.js` | `users` (R/U) |
| 19 | `pages/visitor-stem-overview.html` | Khách | `js/modules/visitor.js` | `subjects`, `projects` (R) |
| 20 | `pages/visitor-challenge-preview.html` | Khách | `js/modules/visitor.js` | `challenges` (R) |
| 21 | `pages/visitor-topic-feedback.html` | Khách | `js/modules/visitor.js` | `feedbacks` (C/R) |
| 22 | `pages/admin-dashboard.html` | Quản trị viên | `js/modules/admin-dashboard.js` | Toàn bộ `db.json` (R) |
| 23 | `pages/admin-user-management.html` | Quản trị viên | `js/modules/admin-users.js` | `users` (C/R/U/Lưu trữ) |
| 24 | `pages/admin-program-config.html` | Quản trị viên | `js/modules/admin-config.js` | `subjects`, `badges`, `programConfig` (C/R/U/D) |
