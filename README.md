# Báo cáo Bài tập lớn Vật lý A1 -- Bài 4: Xác định phương trình chuyển động của tên lửa

Dự án LaTeX hoàn chỉnh, thiết kế sẵn sàng để tải lên **Overleaf** và biên dịch thành báo cáo học thuật PDF theo tiêu chuẩn đại học (ĐHBK TP.HCM).

## Cấu trúc thư mục
```
Physics_Project/
├── main.tex                          # Tệp điều khiển chính
├── references.bib                    # Cơ sở dữ liệu tài liệu tham khảo (BibTeX)
├── README.md                         # Hướng dẫn sử dụng dự án
├── config/
│   ├── packages.tex                  # Khai báo các gói LaTeX
│   ├── formatting.tex                # Thiết lập khổ giấy A4, căn lề, header/footer, listings
│   └── commands.tex                  # Các lệnh ký hiệu toán học/vật lý thống nhất
├── chapters/
│   ├── cover.tex                     # Trang bìa chuẩn báo cáo BTL ĐHBK TP.HCM
│   ├── introduction.tex              # Chương 1: Giới thiệu đề tài
│   ├── theoretical_background.tex    # Chương 2: Cơ sở lý thuyết (kèm hình TikZ hệ kín)
│   ├── main_analysis.tex             # Chương 3: Giải tích phương trình chuyển động
│   ├── calculations.tex              # Chương 4: Chương trình Python Symbolic và kết quả số
│   ├── discussion.tex                # Chương 5: Thảo luận kết quả và phân tích mở rộng
│   └── conclusion.tex                # Chương 6: Kết luận
├── figures/
│   ├── README.md
│   ├── fig_kinematics.png            # Đồ thị a(t), v(t), y(t) (300 DPI)
│   ├── fig_symbolic_vs_numerical.png # Đối chiếu Symbolic vs. RK45 (300 DPI)
│   └── fig_sensitivity.png           # Khảo sát độ nhạy tham số R và v' (300 DPI)
├── tables/
│   ├── README.md
│   └── tab_kinematics_data.tex       # Bảng số liệu động học theo thời gian
└── scripts/
    └── rocket_simulation.py          # Mã nguồn Python (SymPy, NumPy, SciPy, Matplotlib)
```

## Hướng dẫn biên dịch trên Overleaf
1. Tải lên toàn bộ tệp `Physics_Project.zip` vào Overleaf (**New Project -> Upload Project**).
2. Vào **Menu -> Settings -> Compiler**, giữ nguyên mặc định **pdfLaTeX** (Overleaf hỗ trợ sẵn gói tiếng Việt `T5` và `babel[vietnamese]`).
3. Chọn **Main document** là `main.tex` và nhấn **Recompile**.
4. Chỉnh sửa thông tin giảng viên và sinh viên/nhóm thực hiện trong tệp `chapters/cover.tex`.
