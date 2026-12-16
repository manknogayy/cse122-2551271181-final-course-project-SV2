# Phân Công Nhóm & Quy Tắc Chống Xung Đột Mã Nguồn (StemQuest)

## 1. Quyền sở hữu tệp (File Ownership & Zone Locking)

| Thành viên | Nhánh Git | File lõi sở hữu | Thư mục / Module riêng | Tiền tố CSS bắt buộc |
| :--- | :--- | :--- | :--- | :--- |
| **SV1** | `feat/sv1-auth-common`<br>`feat/sv1-student-portal` | `js/main.js` | `js/modules/auth.js`, `js/modules/student-*.js` | `.st-*`, `.auth-*` |
| **SV2** | `feat/sv2-register-notify`<br>`feat/sv2-teacher-workspace` | `js/leaderboard.js` | `js/modules/register-reset.js`, `js/modules/notifications.js`, `js/modules/teacher-*.js`, `css/pages/teacher.css` | `.tc-*`, `.lb-*` |
| **SV3** | `feat/sv3-core-api-visitor`<br>`feat/sv3-admin-profile` | `js/api.js`, `db.json`, `css/style.css` (CORE) | `js/modules/admin-*.js`, `js/modules/visitor.js`, `js/modules/profile-settings.js` | `.ad-*`, `.vs-*` |

## 2. Quy tắc phối hợp khi làm việc chung
1. Không chỉnh sửa trực tiếp mã của thành viên khác nếu chưa trao đổi trước trên nhóm chat; khi cần hàm dùng chung ở `js/main.js` hoặc `js/api.js`, báo cho chủ sở hữu tệp thêm hoặc mở PR nhỏ riêng.
2. CSS phân vùng rõ trong `css/style.css` và `css/responsive.css` theo 4 khối comment (`CORE`, `SV1`, `SV2`, `SV3`). CSS đặc thù của SV2 đặt trong `css/pages/teacher.css` với tiền tố `.tc-*` và `.lb-*`.
3. Mọi thao tác CRUD phải đi qua `js/api.js` (`getAll`, `getById`, `create`, `update`, `softDelete`, `removeHard`) để tương thích cả `JSON Server` (`http://localhost:3000`) lẫn chế độ fallback `LocalStorage`.
4. Trước khi mở PR vào `dev`, chạy `git switch dev`, `git pull origin dev`, rồi rebase/merge `dev` vào nhánh tính năng cá nhân để xử lý xung đột tại máy cá nhân trước.
