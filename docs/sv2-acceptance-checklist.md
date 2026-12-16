# Checklist Nghiệm Thu 10 Bước — SV2 (Giáo viên & Bảng xếp hạng)

## Bảng kiểm tra tiến độ SV2

| Bước | Hạng mục | Trạng thái | Ghi chú & Bằng chứng kiểm chứng |
| :---: | :--- | :---: | :--- |
| 1 | Bản mô phỏng (Figma/Canva) | Hoàn tất khung SVG | Đã cập nhật đồng bộ 8 wireframe SVG chi tiết khớp 1-1 với giao diện thật tại `design/mockups/sv2/` (gắn thêm link Figma/Canva vào `design/figma-link.txt` nếu nhóm dùng công cụ ngoài). |
| 2 | HTML5 ngữ nghĩa | Hoàn thành | Đủ 8 file HTML chuẩn ngữ nghĩa (`<header>`, `<main>`, `<aside>`, `<table>` có `<caption>` + `scope="col"`, `<fieldset>`/`<legend>`, `<label for>`, `<canvas role="img">`, `autocomplete`, `aria-*`). |
| 3 | CSS đồng bộ | Hoàn thành | Dùng Design System từ `css/style.css`; CSS riêng SV2 dùng tiền tố `.tc-*`, `.lb-*` trong `css/pages/teacher.css`, đảm bảo tương phản Dark Mode cho STEM badges, filter tab active, podium rank badge và toast. |
| 4 | JavaScript trọng tâm | Hoàn thành | Đầy đủ CRUD dự án & nhiệm vụ S-T-E-M kèm bật/tắt trạng thái nhiệm vụ và lọc theo phân môn (`teacher-projects.js`), quản lý thử thách & bật/tắt `isActive` (`teacher-challenges.js`), quản lý thông báo (tạo mới, chuyển đã đọc/chưa đọc, lưu trữ mềm & tự đồng bộ từ CRUD/xóa mềm tại `notifications.js`), chấm điểm Rubric theo `maxScore` + xem trước & đồng bộ tự động `submissions → scores → notifications` (`teacher-grading.js`), biểu đồ Canvas 4 chế độ (cột, thanh ngang, tiến bộ, S–T–E–M) + hover tooltip + export CSV (`leaderboard.js`, `teacher-leaderboard.js`). |
| 5 | Tích hợp dữ liệu & Trạng thái | Hoàn thành | Đồng bộ `db.json` & `seed-data.js`; bao phủ `Loading`, `Empty`, `Error`, `pending`, `completed`, `rejected`, `disabled`, `archived`. |
| 6 | Responsive | Hoàn thành | Kiểm thử trên `1440px`, `768px`, `390px`: sidebar drawer mobile, bảng chấm điểm/BXH tự chuyển thẻ, Canvas co giãn không overlap chữ. |
| 7 | Nhánh Git | Cần thao tác trên Git | Tạo nhánh `feat/sv2-register-notify` và `feat/sv2-teacher-workspace` từ `dev` trước khi push/mở PR nhóm. |
| 8 | Commit rõ ràng | Đang thực hiện | Dùng Conventional Commits (`feat(sv2): ...`, `fix(sv2): ...`, `style(sv2): ...`, `docs(sv2): ...`). |
| 9 | Pull Request & Review | Chờ ghép nhóm | Mở PR vào `dev`, review chéo schema `submissions`/`scores` với SV1 (`student-submission.html`) và SV3 (`db.json`). |
| 10 | Video OBS giảng giải (5–8 phút) | Chờ quay | Thực hiện theo kịch bản bên dưới. |

---

## Kịch bản Video OBS & Live-Code chứng minh "Làm lại được" (Bước 10)

1. **Demo luồng Giáo viên (2 phút):**
   - Mở `pages/teacher-dashboard.html` → xem KPI và tiến độ dự án.
   - Qua `pages/teacher-project-design.html` → tạo 1 dự án mới với 2 nhiệm vụ (S, M), sau đó thử bấm **Lưu trữ** (soft-delete) và kiểm tra tab *Lưu trữ*.
   - Qua `pages/teacher-challenge-manage.html` → bật/tắt trạng thái `Kích hoạt` / `Vô hiệu hóa` thử thách.
   - Qua `pages/teacher-grading.html` → mở bài `pending`, nhập điểm Rubric 3 tiêu chí, bấm **Lưu điểm & Đồng bộ BXH**.
   - Qua `pages/teacher-leaderboard.html` → chuyển chế độ biểu đồ **Cột / Thanh ngang / Tiến bộ**, bật Dark Mode trên `OBS / DEV BAR` để thấy Canvas tự đổi màu.
2. **Giải thích kiến trúc & Luồng dữ liệu (1.5 phút):**
   - Chỉ ra luồng `teacher-grading.js`: `update('submissions', ...)` → `syncScores()` cập nhật `scores` và tính lại `rank` → `create('notifications', ...)`.
   - Giải thích vẽ Canvas Retina (`devicePixelRatio`) và đọc CSS variables động trong `js/leaderboard.js`.
3. **Live-Code chứng minh làm lại được (1.5–2 phút):**
   - *Gợi ý 1:* Thêm nhanh 1 tiêu chí phụ hoặc điều chỉnh ngưỡng xếp hạng huy hiệu trong `syncScores()` (`js/modules/teacher-grading.js`) và chạy chấm lại 1 bài ngay trên trình duyệt.
   - *Gợi ý 2:* Thêm bộ lọc lớp mới (VD: `11A1`) vào `pages/teacher-leaderboard.html` hoặc tinh chỉnh màu cột trong `drawLeaderboardChart()` (`js/leaderboard.js`) và reload kiểm chứng ngay.
