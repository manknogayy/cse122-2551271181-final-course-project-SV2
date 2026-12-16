export const DEFAULT_DB = {
  "users": [
    {
      "id": "usr_01",
      "username": "admin01",
      "fullName": "Quản trị hệ thống",
      "password": "123456",
      "email": "admin01@stemquest.edu.vn",
      "role": "admin",
      "classId": "ALL",
      "status": "active",
      "createdAt": "2026-09-01T08:00:00Z"
    },
    {
      "id": "usr_02",
      "username": "teacher01",
      "fullName": "Cô Nguyễn Minh Anh",
      "password": "123456",
      "email": "teacher01@stemquest.edu.vn",
      "role": "teacher",
      "classId": "10A1",
      "status": "active",
      "createdAt": "2026-09-02T08:00:00Z"
    },
    {
      "id": "usr_03",
      "username": "student01",
      "fullName": "Lê Gia Hân",
      "password": "123456",
      "email": "student01@stemquest.edu.vn",
      "role": "student",
      "classId": "10A1",
      "status": "active",
      "createdAt": "2026-09-05T08:00:00Z"
    },
    {
      "id": "usr_04",
      "username": "student02",
      "fullName": "Trần Minh Khôi",
      "password": "123456",
      "email": "khoi.tran@stemquest.edu.vn",
      "role": "student",
      "classId": "10A1",
      "status": "active",
      "createdAt": "2026-09-05T08:10:00Z"
    },
    {
      "id": "usr_05",
      "username": "student03",
      "fullName": "Nguyễn Đức Anh",
      "password": "123456",
      "email": "anh.nguyen@stemquest.edu.vn",
      "role": "student",
      "classId": "10A2",
      "status": "active",
      "createdAt": "2026-09-05T08:20:00Z"
    },
    {
      "id": "usr_06",
      "username": "student04",
      "fullName": "Phạm Quốc Bảo",
      "password": "123456",
      "email": "bao.pham@stemquest.edu.vn",
      "role": "student",
      "classId": "10A2",
      "status": "active",
      "createdAt": "2026-09-05T08:30:00Z"
    },
    {
      "id": "usr_07",
      "username": "student05",
      "fullName": "Vũ Thảo My",
      "password": "123456",
      "email": "my.vu@stemquest.edu.vn",
      "role": "student",
      "classId": "10A2",
      "status": "active",
      "createdAt": "2026-09-05T08:40:00Z"
    }
  ],
  "subjects": [
    {
      "id": "sub_s",
      "code": "S",
      "name": "Khoa học",
      "color": "#10B981",
      "description": "Khám phá hiện tượng tự nhiên, vật lý, hóa học và sinh học ứng dụng.",
      "status": "active"
    },
    {
      "id": "sub_t",
      "code": "T",
      "name": "Công nghệ",
      "color": "#0EA5E9",
      "description": "Ứng dụng cảm biến, lập trình nhúng, công cụ số và thu thập dữ liệu.",
      "status": "active"
    },
    {
      "id": "sub_e",
      "code": "E",
      "name": "Kỹ thuật",
      "color": "#F97316",
      "description": "Quy trình thiết kế kỹ thuật, chế tạo nguyên mẫu và thử nghiệm chịu lực.",
      "status": "active"
    },
    {
      "id": "sub_m",
      "code": "M",
      "name": "Toán học",
      "color": "#8B5CF6",
      "description": "Mô hình hóa số liệu, hình học không gian, hàm số và tối ưu thông số.",
      "questions": [
        {
          "prompt": "Lớp giấy bạc bên trong hộp giữ ấm giúp hạn chế hình thức truyền nhiệt nào là chủ yếu?",
          "options": ["Bức xạ nhiệt", "Đối lưu cưỡng bức", "Dẫn nhiệt qua kim loại", "Bay hơi"],
          "answerIndex": 0
        },
        {
          "prompt": "Khe hở ở nắp hộp giữ ấm gây thất thoát nhiệt chủ yếu qua cơ chế nào?",
          "options": ["Khúc xạ ánh sáng", "Đối lưu không khí nóng", "Từ hóa", "Nhiễu xạ"],
          "answerIndex": 1
        }
      ],
      "isActive": true,
      "status": "active"
    }
  ],
  "projects": [
    {
      "id": "prj_01",
      "title": "Bộ lọc nước mini ứng dụng vật liệu tự nhiên",
      "description": "Thiết kế mô hình lọc nước 4 tầng, đo độ đục bằng cảm biến quang và tính lưu lượng dòng chảy thực tế.",
      "classId": "10A1",
      "dueDate": "2026-12-28",
      "phases": [
        {
          "phaseNumber": 1,
          "name": "Khảo sát vật liệu",
          "goal": "Đo độ đục và tính chất lọc từng lớp cát, sỏi, than hoạt tính."
        },
        {
          "phaseNumber": 2,
          "name": "Thiết kế & Tính toán",
          "goal": "Vẽ bản thiết kế 2D và tính thể tích từng tầng lọc."
        },
        {
          "phaseNumber": 3,
          "name": "Chế tạo & Thử nghiệm",
          "goal": "Lắp ráp bộ lọc hoàn chỉnh và đo lưu lượng nước sau lọc."
        }
      ],
      "teacherId": "usr_02",
      "status": "active",
      "createdAt": "2026-11-15T09:00:00Z"
    },
    {
      "id": "prj_02",
      "title": "Cầu chịu lực kết cấu giàn tam giác",
      "description": "Vận dụng định lý hình học tam giác và phân tích lực nén kéo để chế tạo mô hình cầu từ que kem chịu tải tối đa.",
      "classId": "10A2",
      "dueDate": "2027-01-05",
      "phases": [
        {
          "phaseNumber": 1,
          "name": "Phân tích lực",
          "goal": "Xác định vùng chịu nén và vùng chịu kéo trên dầm cầu."
        },
        {
          "phaseNumber": 2,
          "name": "Thiết kế tỷ lệ",
          "goal": "Tính góc nối giàn tam giác tối ưu vật liệu."
        },
        {
          "phaseNumber": 3,
          "name": "Kiểm thử tải trọng",
          "goal": "Đo tải trọng phá hủy và lập báo cáo hệ số an toàn."
        }
      ],
      "teacherId": "usr_02",
      "status": "active",
      "createdAt": "2026-11-20T09:00:00Z"
    },
    {
      "id": "prj_03",
      "title": "Hệ thống tưới cây tự động theo độ ẩm đất",
      "description": "Lắp ráp mạch cảm biến độ ẩm kết hợp bơm mini và lập trình ngưỡng tưới tiết kiệm nước cho vườn trường.",
      "classId": "10A1",
      "dueDate": "2027-01-12",
      "phases": [
        {
          "phaseNumber": 1,
          "name": "Đo độ ẩm thực nghiệm",
          "goal": "Xác định ngưỡng độ ẩm lý tưởng của đất trồng."
        },
        {
          "phaseNumber": 2,
          "name": "Lập trình điều khiển",
          "goal": "Viết logic bật/tắt rơ-le máy bơm có độ trễ."
        },
        {
          "phaseNumber": 3,
          "name": "Lắp đặt vận hành",
          "goal": "Thử nghiệm 7 ngày và đo lượng nước tiết kiệm."
        }
      ],
      "teacherId": "usr_02",
      "status": "active",
      "createdAt": "2026-11-28T09:00:00Z"
    },
    {
      "id": "prj_04",
      "title": "Xe mô hình năng lượng mặt trời",
      "description": "Dự án đã hoàn thành học kỳ trước, lưu trữ làm tài liệu tham khảo cho khóa mới.",
      "classId": "10A1",
      "dueDate": "2026-11-01",
      "phases": [
        {
          "phaseNumber": 1,
          "name": "Nghiên cứu pin quang điện",
          "goal": "Đo hiệu điện thế theo góc chiếu sáng."
        },
        {
          "phaseNumber": 2,
          "name": "Lắp khung truyền động",
          "goal": "Giảm ma sát trục bánh xe."
        },
        {
          "phaseNumber": 3,
          "name": "Chạy thử nghiệm",
          "goal": "Đo vận tốc trung bình trên quãng đường 10m."
        }
      ],
      "teacherId": "usr_02",
      "status": "archived",
      "createdAt": "2026-10-01T09:00:00Z"
    },
    {
      "id": "prj_05",
      "title": "Nhà kính thông minh điều hòa nhiệt độ",
      "description": "Thiết kế mô hình nhà kính mini tự mở cửa thông gió khi nhiệt độ vượt 32 độ C.",
      "classId": "10A2",
      "dueDate": "2027-01-20",
      "phases": [
        {
          "phaseNumber": 1,
          "name": "Khảo sát hiệu ứng nhà kính",
          "goal": "So sánh nhiệt độ trong và ngoài nhà kính."
        },
        {
          "phaseNumber": 2,
          "name": "Thiết kế cơ cấu mở cửa",
          "goal": "Dùng động cơ servo kết hợp cảm biến nhiệt."
        },
        {
          "phaseNumber": 3,
          "name": "Đánh giá hiệu quả",
          "goal": "Ghi biểu đồ biến thiên nhiệt độ theo giờ."
        }
      ],
      "teacherId": "usr_02",
      "status": "completed",
      "createdAt": "2026-10-18T09:00:00Z"
    }
  ],
  "tasks": [
    {
      "id": "tsk_01",
      "projectId": "prj_01",
      "subjectId": "sub_s",
      "phase": 1,
      "title": "Khảo sát tính chất lọc của cát, sỏi, than hoạt tính",
      "assignedTo": "usr_04",
      "status": "completed",
      "dueDate": "2026-12-18"
    },
    {
      "id": "tsk_02",
      "projectId": "prj_01",
      "subjectId": "sub_m",
      "phase": 2,
      "title": "Tính thể tích tầng lọc và đo lưu lượng ml/phút",
      "assignedTo": "usr_03",
      "status": "completed",
      "dueDate": "2026-12-21"
    },
    {
      "id": "tsk_03",
      "projectId": "prj_01",
      "subjectId": "sub_e",
      "phase": 2,
      "title": "Chế tạo khung trụ lọc chống rò rỉ nước",
      "assignedTo": "usr_04",
      "status": "completed",
      "dueDate": "2026-12-23"
    },
    {
      "id": "tsk_04",
      "projectId": "prj_01",
      "subjectId": "sub_t",
      "phase": 3,
      "title": "Gắn cảm biến đo độ đục và ghi dữ liệu thử nghiệm",
      "assignedTo": "usr_03",
      "status": "in_progress",
      "dueDate": "2026-12-27"
    },
    {
      "id": "tsk_05",
      "projectId": "prj_02",
      "subjectId": "sub_s",
      "phase": 1,
      "title": "Phân tích lực nén kéo tại các thanh dầm chịu tải",
      "assignedTo": "usr_05",
      "status": "completed",
      "dueDate": "2026-12-22"
    },
    {
      "id": "tsk_06",
      "projectId": "prj_02",
      "subjectId": "sub_m",
      "phase": 2,
      "title": "Tính tỷ lệ chiều dài thanh và góc giàn tam giác",
      "assignedTo": "usr_06",
      "status": "completed",
      "dueDate": "2026-12-28"
    },
    {
      "id": "tsk_07",
      "projectId": "prj_02",
      "subjectId": "sub_e",
      "phase": 3,
      "title": "Lắp ráp cầu mô hình và kiểm thử tải trọng chuẩn",
      "assignedTo": "usr_07",
      "status": "pending",
      "dueDate": "2027-01-04"
    },
    {
      "id": "tsk_08",
      "projectId": "prj_03",
      "subjectId": "sub_s",
      "phase": 1,
      "title": "Đo ngưỡng độ ẩm tối ưu của ba loại đất trồng",
      "assignedTo": "usr_03",
      "status": "completed",
      "dueDate": "2026-12-26"
    },
    {
      "id": "tsk_09",
      "projectId": "prj_03",
      "subjectId": "sub_t",
      "phase": 2,
      "title": "Lắp cảm biến độ ẩm đất và lập trình rơ-le bơm mini",
      "assignedTo": "usr_04",
      "status": "in_progress",
      "dueDate": "2027-01-03"
    },
    {
      "id": "tsk_10",
      "projectId": "prj_03",
      "subjectId": "sub_m",
      "phase": 3,
      "title": "Thống kê lượng nước tiết kiệm trong 7 ngày thử nghiệm",
      "assignedTo": "usr_05",
      "status": "pending",
      "dueDate": "2027-01-11"
    },
    {
      "id": "tsk_11",
      "projectId": "prj_05",
      "subjectId": "sub_s",
      "phase": 1,
      "title": "Ghi nhận chênh lệch nhiệt độ trong và ngoài nhà kính",
      "assignedTo": "usr_06",
      "status": "completed",
      "dueDate": "2026-12-10"
    },
    {
      "id": "tsk_12",
      "projectId": "prj_05",
      "subjectId": "sub_e",
      "phase": 2,
      "title": "Lắp cơ cấu servo đóng mở cửa thông gió ở 32°C",
      "assignedTo": "usr_07",
      "status": "completed",
      "dueDate": "2026-12-15"
    }
  ],
  "challenges": [
    {
      "id": "chl_01",
      "title": "Xử lý nguồn nước nhiễm phèn khẩn cấp",
      "subjectId": "sub_s",
      "timeLimit": 900,
      "points": 100,
      "stages": [
        {
          "name": "Quan sát",
          "prompt": "Mô tả màu sắc, mùi và độ pH ban đầu của mẫu nước nhiễm phèn.",
          "hint": "Nước nhiễm phèn thường có vị chua, pH < 5.5 và váng vàng."
        },
        {
          "name": "Giả thuyết",
          "prompt": "Đề xuất thứ tự các lớp vật liệu lọc và giải thích phản ứng trung hòa.",
          "hint": "Kết hợp sỏi tạo thoáng, cát mịn giữ cặn và than hoạt tính khử mùi."
        },
        {
          "name": "Thực hiện",
          "prompt": "Lập quy trình lọc thử nghiệm 3 bước với chai nhựa và vật liệu sẵn có.",
          "hint": "Đặt bông gòn ở đáy phễu trước khi xếp lớp vật liệu từ mịn đến thô."
        },
        {
          "name": "Kết luận",
          "prompt": "Rút ra tiêu chí đánh giá nguồn nước đạt chuẩn sinh hoạt cơ bản.",
          "hint": "Kiểm tra lại độ trong, mùi và độ pH gần trung tính 6.5–7.5."
        }
      ],
      "questions": [
        {
          "prompt": "Nước nhiễm phèn thường có đặc điểm pH nào sau đây?",
          "options": ["pH < 5.5 (tính axit)", "pH = 7.0 (trung tính)", "pH > 9.0 (kiềm mạnh)", "Không ảnh hưởng đến độ pH"],
          "answerIndex": 0
        },
        {
          "prompt": "Vật liệu nào trong cột lọc mini giúp khử mùi và hấp phụ tạp chất hữu cơ tốt nhất?",
          "options": ["Sỏi thô", "Than hoạt tính", "Cát hạt lớn", "Đá cuội"],
          "answerIndex": 1
        }
      ],
      "isActive": true,
      "status": "active"
    },
    {
      "id": "chl_02",
      "title": "Lập trình logic bật đèn tự động theo độ sáng",
      "subjectId": "sub_t",
      "timeLimit": 1200,
      "points": 120,
      "stages": [
        {
          "name": "Quan sát",
          "prompt": "Xác định mối quan hệ giữa cường độ sáng và điện trở quang trở LDR.",
          "hint": "Ánh sáng càng mạnh thì điện trở quang trở càng giảm."
        },
        {
          "name": "Giả thuyết",
          "prompt": "Đặt 2 ngưỡng bật/tắt khác nhau để tránh đèn nhấp nháy khi trời râm.",
          "hint": "Dùng cơ chế trễ (hysteresis), ví dụ bật < 350 lux và tắt > 420 lux."
        },
        {
          "name": "Thực hiện",
          "prompt": "Viết lưu đồ thuật toán vòng lặp đọc cảm biến mỗi 5 giây.",
          "hint": "Gồm khối Đọc cảm biến → So sánh ngưỡng → Điều khiển rơ-le."
        },
        {
          "name": "Kết luận",
          "prompt": "Ước tính lượng điện năng tiết kiệm được trong 30 ngày vận hành.",
          "hint": "So sánh số giờ bật đèn thực tế với chế độ bật cố định 12h/ngày."
        }
      ],
      "questions": [
        {
          "prompt": "Khi cường độ ánh sáng tăng mạnh, điện trở của quang trở LDR thay đổi như thế nào?",
          "options": ["Tăng tuyến tính", "Giảm xuống", "Không thay đổi", "Bằng 0 tuyệt đối"],
          "answerIndex": 1
        },
        {
          "prompt": "Vì sao cần đặt hai ngưỡng bật/tắt (hysteresis) trong mạch đèn tự động?",
          "options": ["Giảm giá thành cảm biến", "Tránh đèn nhấp nháy liên tục khi ánh sáng dao động", "Tăng công suất bóng đèn", "Để cảm biến hoạt động khi mất điện"],
          "answerIndex": 1
        }
      ],
      "isActive": true,
      "status": "active"
    },
    {
      "id": "chl_03",
      "title": "Thiết kế tháp giấy chịu tải trọng 2kg",
      "subjectId": "sub_e",
      "timeLimit": 720,
      "points": 100,
      "stages": [
        {
          "name": "Quan sát",
          "prompt": "So sánh khả năng chịu nén của ống trụ tròn và cột hộp vuông bằng giấy A4.",
          "hint": "Hình trụ tròn phân tán ứng suất nén đều quanh chu vi hơn."
        },
        {
          "name": "Giả thuyết",
          "prompt": "Dự đoán vị trí dễ bị oằn nhất khi đặt chồng sách lên đỉnh tháp.",
          "hint": "Phần giữa thân cột dài dễ bị uốn ngang nếu thiếu giằng chéo."
        },
        {
          "name": "Thực hiện",
          "prompt": "Phác thảo số lượng trụ chân đế và thanh giằng tam giác tối ưu.",
          "hint": "Bố trí 4–6 trụ giấy cuộn chặt, buộc thanh giằng ở độ cao 1/2 thân."
        },
        {
          "name": "Kết luận",
          "prompt": "Tổng kết nguyên lý phân bố tải trọng trong công trình dân dụng.",
          "hint": "Liên hệ tới kết cấu giàn không gian của tháp truyền hình và cầu thép."
        }
      ],
      "questions": [
        {
          "prompt": "Hình dạng cột giấy nào phân tán ứng suất nén đều nhất theo chu vi?",
          "options": ["Cột chữ L", "Cột tiết diện dẹt", "Ống trụ tròn", "Thanh tam giác mở"],
          "answerIndex": 2
        },
        {
          "prompt": "Thanh giằng chéo dạng tam giác trên tháp giúp cải thiện yếu tố nào?",
          "options": ["Chống oằn ngang và tăng độ cứng kết cấu", "Tăng khối lượng tháp lên gấp đôi", "Làm giảm chiều cao tháp", "Thay thế hoàn toàn chân đế"],
          "answerIndex": 0
        }
      ],
      "isActive": true,
      "status": "active"
    },
    {
      "id": "chl_04",
      "title": "Tối ưu góc phóng tên lửa nước bằng hàm bậc 2",
      "subjectId": "sub_m",
      "timeLimit": 900,
      "points": 100,
      "stages": [
        {
          "name": "Quan sát",
          "prompt": "Ghi nhận tầm bay xa ở các góc phóng 30, 45 và 60 độ.",
          "hint": "Góc quá thấp rơi sớm, góc quá cao tốn lực đẩy theo phương thẳng đứng."
        },
        {
          "name": "Giả thuyết",
          "prompt": "Lập giả thuyết về tỷ lệ nước trong chai ảnh hưởng đến vận tốc đầu.",
          "hint": "Thường khoảng 1/3 thể tích chai nước cân bằng giữa khối lượng và áp suất khí."
        },
        {
          "name": "Thực hiện",
          "prompt": "Mô hình hóa quỹ đạo bay bằng phương trình parabol y = ax^2 + bx.",
          "hint": "Tìm tọa độ đỉnh parabol và giao điểm với trục hoành để tính tầm xa."
        },
        {
          "name": "Kết luận",
          "prompt": "Xác định góc phóng lý tưởng trong điều kiện có lực cản gió.",
          "hint": "Khi có sức cản không khí, góc tối ưu thường nhỏ hơn 45 độ (khoảng 38–42 độ)."
        }
      ],
      "questions": [
        {
          "prompt": "Trong điều kiện lý tưởng không có lực cản không khí, góc phóng nào cho tầm xa lớn nhất?",
          "options": ["15 độ", "30 độ", "45 độ", "75 độ"],
          "answerIndex": 2
        },
        {
          "prompt": "Quỹ đạo bay của tên lửa nước trong mặt phẳng thẳng đứng được mô hình hóa gần đúng bằng đường nào?",
          "options": ["Đường thẳng", "Parabol (hàm bậc 2)", "Đường tròn khép kín", "Đường sin tuần hoàn"],
          "answerIndex": 1
        }
      ],
      "isActive": false,
      "status": "disabled"
    },
    {
      "id": "chl_05",
      "title": "Cân bằng nhiệt cho hộp giữ ấm thực phẩm tái chế",
      "subjectId": "sub_s",
      "timeLimit": 900,
      "points": 110,
      "stages": [
        {
          "name": "Quan sát",
          "prompt": "Đo tốc độ giảm nhiệt của cốc nước nóng trong 3 loại hộp vật liệu khác nhau.",
          "hint": "Ghi nhiệt độ sau mỗi 5 phút trong 20 phút."
        },
        {
          "name": "Giả thuyết",
          "prompt": "Chọn lớp vật liệu cách nhiệt hạn chế dẫn nhiệt và bức xạ nhiệt.",
          "hint": "Kết hợp giấy bạc phản xạ bức xạ và lớp không khí tĩnh/xốp."
        },
        {
          "name": "Thực hiện",
          "prompt": "Thiết kế cấu trúc thành hộp 2 lớp kín nắp.",
          "hint": "Đảm bảo không có khe hở đối lưu khí nóng thoát ra ngoài."
        },
        {
          "name": "Kết luận",
          "prompt": "Đánh giá tỷ lệ giữ nhiệt và khả năng tái sử dụng vật liệu.",
          "hint": "Tính phần trăm độ chênh nhiệt độ giảm được so với hộp thường."
        }
      ],
      "questions": [
        {
          "prompt": "Lớp giấy bạc bên trong hộp giữ ấm giúp hạn chế hình thức truyền nhiệt nào là chủ yếu?",
          "options": ["Bức xạ nhiệt", "Đối lưu cưỡng bức", "Dẫn nhiệt qua kim loại", "Bay hơi"],
          "answerIndex": 0
        },
        {
          "prompt": "Khe hở ở nắp hộp giữ ấm gây thất thoát nhiệt chủ yếu qua cơ chế nào?",
          "options": ["Khúc xạ ánh sáng", "Đối lưu không khí nóng", "Từ hóa", "Nhiễu xạ"],
          "answerIndex": 1
        }
      ],
      "isActive": true,
      "status": "active"
    }
  ],
  "submissions": [
    {
      "id": "subm_01",
      "studentId": "usr_04",
      "studentName": "Trần Minh Khôi",
      "classId": "10A1",
      "targetId": "prj_01",
      "targetTitle": "Bộ lọc nước mini — Báo cáo GĐ 3",
      "subjectId": "sub_s",
      "type": "project",
      "content": "Đã hoàn thành mô hình 4 tầng lọc (sỏi, cát thạch anh, than hoạt tính, bông gòn). Độ đục giảm từ 85 NTU xuống 12 NTU sau 3 lần thử.",
      "fileUrl": "bao-cao-loc-nuoc-khoi.pdf",
      "status": "pending",
      "score": null,
      "rubric": {
        "stem": 34,
        "creative": 25,
        "practical": 26
      },
      "feedback": "",
      "submittedAt": "2026-12-12T10:15:00Z"
    },
    {
      "id": "subm_02",
      "studentId": "usr_06",
      "studentName": "Phạm Quốc Bảo",
      "classId": "10A2",
      "targetId": "chl_02",
      "targetTitle": "Thử thách: Cảm biến ánh sáng tự động",
      "subjectId": "sub_t",
      "type": "challenge",
      "content": "Đề xuất ngưỡng bật 350 lux và ngưỡng tắt 420 lux để tránh nhiễu khi mây che. Kèm sơ đồ thuật toán vòng lặp kiểm tra mỗi 5 giây.",
      "fileUrl": "so-do-cam-bien-bao.pdf",
      "status": "pending",
      "score": null,
      "rubric": {
        "stem": 32,
        "creative": 24,
        "practical": 24
      },
      "feedback": "",
      "submittedAt": "2026-12-12T09:40:00Z"
    },
    {
      "id": "subm_03",
      "studentId": "usr_03",
      "studentName": "Lê Gia Hân",
      "classId": "10A1",
      "targetId": "prj_02",
      "targetTitle": "Cầu chịu lực kết cấu giàn tam giác",
      "subjectId": "sub_e",
      "type": "project",
      "content": "Mô hình cầu dài 40cm chịu được tải trọng 6.4kg gấp 18 lần khối lượng cầu. Có đầy đủ bảng tính lực nén kéo.",
      "fileUrl": "cau-chiu-luc-han.pdf",
      "status": "completed",
      "score": 94,
      "rubric": {
        "stem": 38,
        "creative": 28,
        "practical": 28
      },
      "feedback": "Kết cấu đối xứng chắc chắn, phần tính toán hình học và phân tích lực rất thuyết phục.",
      "submittedAt": "2026-12-11T16:20:00Z"
    },
    {
      "id": "subm_04",
      "studentId": "usr_05",
      "studentName": "Nguyễn Đức Anh",
      "classId": "10A2",
      "targetId": "chl_03",
      "targetTitle": "Thử thách: Tháp giấy chịu tải trọng 2kg",
      "subjectId": "sub_e",
      "type": "challenge",
      "content": "Sử dụng 6 trụ giấy cuộn chặt nối bằng thanh giằng tam giác ở 2 tầng, chịu được 2.3kg trong 60 giây.",
      "fileUrl": "thap-giay-ducanh.pdf",
      "status": "completed",
      "score": 86,
      "rubric": {
        "stem": 35,
        "creative": 25,
        "practical": 26
      },
      "feedback": "Giải pháp đơn giản, hiệu quả. Cần bổ sung nhận xét về độ lệch tâm khi đặt tải.",
      "submittedAt": "2026-12-11T14:05:00Z"
    },
    {
      "id": "subm_05",
      "studentId": "usr_07",
      "studentName": "Vũ Thảo My",
      "classId": "10A2",
      "targetId": "chl_04",
      "targetTitle": "Tính toán lưu lượng lọc nước & Parabol",
      "subjectId": "sub_m",
      "type": "challenge",
      "content": "Bản nháp mới ghi kết quả đo lần 1, chưa có công thức quy đổi đơn vị lưu lượng.",
      "fileUrl": "bai-nop-thaomy.pdf",
      "status": "rejected",
      "score": 45,
      "rubric": {
        "stem": 18,
        "creative": 14,
        "practical": 13
      },
      "feedback": "Thiếu bước giả thuyết và công thức tính lưu lượng trung bình. Vui lòng bổ sung và nộp lại.",
      "submittedAt": "2026-12-10T20:10:00Z"
    }
  ],
  "scores": [
    {
      "id": "scr_01",
      "studentId": "usr_03",
      "studentName": "Lê Gia Hân",
      "classId": "10A1",
      "subjectId": "sub_e",
      "submissionId": "subm_03",
      "projectScore": 180,
      "challengeScore": 105,
      "score": 285,
      "rank": 1,
      "completedProjects": 4,
      "history": [
        195,
        220,
        248,
        265,
        285
      ],
      "badge": "Nhà phát minh STEM",
      "feedback": "Xuất sắc cả về mô hình lẫn phân tích số liệu.",
      "gradedBy": "usr_02",
      "updatedAt": "2026-12-11T17:00:00Z"
    },
    {
      "id": "scr_02",
      "studentId": "usr_04",
      "studentName": "Trần Minh Khôi",
      "classId": "10A1",
      "subjectId": "sub_s",
      "submissionId": "subm_01",
      "projectScore": 168,
      "challengeScore": 96,
      "score": 264,
      "rank": 2,
      "completedProjects": 3,
      "history": [
        175,
        198,
        224,
        245,
        264
      ],
      "badge": "Chuyên gia giải pháp",
      "feedback": "Thực nghiệm khoa học bài bản, tiến bộ đều.",
      "gradedBy": "usr_02",
      "updatedAt": "2026-12-11T15:30:00Z"
    },
    {
      "id": "scr_03",
      "studentId": "usr_05",
      "studentName": "Nguyễn Đức Anh",
      "classId": "10A2",
      "subjectId": "sub_e",
      "submissionId": "subm_04",
      "projectScore": 163,
      "challengeScore": 88,
      "score": 251,
      "rank": 3,
      "completedProjects": 3,
      "history": [
        160,
        185,
        210,
        232,
        251
      ],
      "badge": "Kỹ sư trẻ",
      "feedback": "Tư duy kết cấu kỹ thuật tốt.",
      "gradedBy": "usr_02",
      "updatedAt": "2026-12-11T14:40:00Z"
    },
    {
      "id": "scr_04",
      "studentId": "usr_06",
      "studentName": "Phạm Quốc Bảo",
      "classId": "10A2",
      "subjectId": "sub_t",
      "submissionId": "subm_02",
      "projectScore": 156,
      "challengeScore": 82,
      "score": 238,
      "rank": 4,
      "completedProjects": 3,
      "history": [
        150,
        178,
        196,
        219,
        238
      ],
      "badge": "Tư duy công nghệ",
      "feedback": "Nắm chắc logic cảm biến và sơ đồ khối.",
      "gradedBy": "usr_02",
      "updatedAt": "2026-12-10T18:00:00Z"
    },
    {
      "id": "scr_05",
      "studentId": "usr_07",
      "studentName": "Vũ Thảo My",
      "classId": "10A2",
      "subjectId": "sub_m",
      "submissionId": "subm_05",
      "projectScore": 124,
      "challengeScore": 74,
      "score": 198,
      "rank": 5,
      "completedProjects": 2,
      "history": [
        130,
        148,
        165,
        182,
        198
      ],
      "badge": "Đang bứt phá",
      "feedback": "Cần rèn thêm phần lập giả thuyết và trình bày công thức.",
      "gradedBy": "usr_02",
      "updatedAt": "2026-12-10T21:00:00Z"
    }
  ],
  "feedbacks": [
    {
      "id": "fb_01",
      "authorName": "Phụ huynh Trần Văn Hùng",
      "email": "hung.tran@gmail.com",
      "topicTitle": "Pin chanh thắp sáng đèn LED",
      "message": "Đề xuất bổ sung dự án điện hóa đơn giản cho học sinh lớp 8–9.",
      "status": "reviewed",
      "createdAt": "2026-11-22T09:00:00Z"
    },
    {
      "id": "fb_02",
      "authorName": "Nguyễn Thu Trang",
      "email": "trang.nt@gmail.com",
      "topicTitle": "Mô hình tái chế nhựa thành gạch sinh thái",
      "message": "Chủ đề gắn với bảo vệ môi trường địa phương rất thiết thực.",
      "status": "pending",
      "createdAt": "2026-12-01T14:30:00Z"
    },
    {
      "id": "fb_03",
      "authorName": "Lê Hoàng Nam",
      "email": "nam.lh@school.edu.vn",
      "topicTitle": "Cánh tay robot thủy lực bằng ống tiêm",
      "message": "Giúp học sinh hiểu rõ nguyên lý Pascal qua sản phẩm trực quan.",
      "status": "pending",
      "createdAt": "2026-12-05T16:10:00Z"
    },
    {
      "id": "fb_04",
      "authorName": "Phạm Minh Châu",
      "email": "chau.pm@gmail.com",
      "topicTitle": "Trạm đo thời tiết mini",
      "message": "Kết hợp đo nhiệt độ, độ ẩm và vẽ biểu đồ thống kê theo tuần.",
      "status": "reviewed",
      "createdAt": "2026-12-07T11:20:00Z"
    },
    {
      "id": "fb_05",
      "authorName": "Đỗ Hải Đăng",
      "email": "dang.dh@gmail.com",
      "topicTitle": "Đèn bàn cảm biến khoảng cách chống cận thị",
      "message": "Học sinh có thể tự lắp mạch còi cảnh báo khi ngồi quá gần bàn.",
      "status": "pending",
      "createdAt": "2026-12-10T08:45:00Z"
    }
  ],
  "notifications": [
    {
      "id": "noti_01",
      "userId": "usr_02",
      "category": "submission",
      "badgeText": "Chờ chấm",
      "badgeClass": "badge-pending",
      "title": "Trần Minh Khôi vừa nộp bài dự án Bộ lọc nước mini",
      "message": "Lớp 10A1 · Giai đoạn 3 (Chế tạo & Thử nghiệm). Nhấn để mở phiếu chấm rubric.",
      "actionUrl": "teacher-grading.html",
      "actionLabel": "Chấm bài ngay",
      "isRead": false,
      "createdAt": "2026-12-12T10:16:00Z"
    },
    {
      "id": "noti_02",
      "userId": "usr_02",
      "category": "submission",
      "badgeText": "T · Công nghệ",
      "badgeClass": "badge-stem-t",
      "title": "Phạm Quốc Bảo hoàn thành thử thách Cảm biến ánh sáng",
      "message": "Lớp 10A2 · Thời gian hoàn thành 14:22 / 20:00. Bài nộp đã vào hàng chờ duyệt.",
      "actionUrl": "teacher-grading.html",
      "actionLabel": "Mở bài nộp",
      "isRead": false,
      "createdAt": "2026-12-12T09:42:00Z"
    },
    {
      "id": "noti_03",
      "userId": "usr_02",
      "category": "system",
      "badgeText": "Hệ thống",
      "badgeClass": "badge-success",
      "title": "Kích hoạt mốc huy hiệu Nhà phát minh STEM học kỳ I",
      "message": "Học sinh đạt từ 250 điểm tích lũy trở lên sẽ tự động nhận huy hiệu trên bảng xếp hạng.",
      "actionUrl": "teacher-leaderboard.html",
      "actionLabel": "Xem BXH",
      "isRead": false,
      "createdAt": "2026-12-12T08:00:00Z"
    },
    {
      "id": "noti_04",
      "userId": "usr_02",
      "category": "submission",
      "badgeText": "Hoàn thành",
      "badgeClass": "badge-completed",
      "title": "Đã đồng bộ điểm chấm 94/100 cho Lê Gia Hân",
      "message": "Điểm dự án Cầu chịu lực đã được cộng vào bảng thành tích lớp 10A1.",
      "actionUrl": "teacher-leaderboard.html",
      "actionLabel": "",
      "isRead": true,
      "createdAt": "2026-12-11T17:05:00Z"
    },
    {
      "id": "noti_05",
      "userId": "usr_02",
      "category": "system",
      "badgeText": "Lưu trữ",
      "badgeClass": "badge-archived",
      "title": "Dự án Xe mô hình năng lượng mặt trời đã chuyển sang Lưu trữ",
      "message": "Dữ liệu nhiệm vụ và điểm số được bảo toàn nguyên vẹn để tra cứu cuối kỳ.",
      "actionUrl": "teacher-project-design.html",
      "actionLabel": "",
      "isRead": true,
      "createdAt": "2026-12-09T11:20:00Z"
    }
  ],
  "badges": [
    {
      "id": "bdg_01",
      "name": "Nhà phát minh STEM",
      "criteria": "Đạt từ 250 điểm tích lũy trở lên",
      "pointsRequired": 250,
      "icon": "award",
      "status": "active"
    },
    {
      "id": "bdg_02",
      "name": "Chuyên gia giải pháp",
      "criteria": "Hoàn thành ít nhất 3 dự án liên môn",
      "pointsRequired": 220,
      "icon": "cpu",
      "status": "active"
    },
    {
      "id": "bdg_03",
      "name": "Kỹ sư trẻ",
      "criteria": "Điểm trung bình rubric Kỹ thuật >= 85",
      "pointsRequired": 200,
      "icon": "wrench",
      "status": "active"
    },
    {
      "id": "bdg_04",
      "name": "Tư duy công nghệ",
      "criteria": "Vượt qua 3 thử thách Công nghệ đúng hạn",
      "pointsRequired": 180,
      "icon": "terminal",
      "status": "active"
    },
    {
      "id": "bdg_05",
      "name": "Tiên phong thử thách",
      "criteria": "Hoàn thành thử thách đầu tiên không quá giờ",
      "pointsRequired": 100,
      "icon": "flag",
      "status": "disabled"
    }
  ],
  "programConfig": {
    "id": "cfg_01",
    "academicYear": "2026-2027",
    "allowGuestPreview": true,
    "defaultChallengeTime": 900,
    "maintenanceMode": false
  }
};
