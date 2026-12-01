# Thư mục `figures/`

Chứa các hình ảnh và đồ thị khoa học (độ phân giải 300 DPI) được tạo trực tiếp từ chương trình mô phỏng Python (`scripts/rocket_simulation.py`):
- `fig_kinematics.png`: Diễn biến gia tốc $a(t)$, vận tốc $v(t)$ và độ cao $y(t)$ trong giai đoạn đốt nhiên liệu.
- `fig_symbolic_vs_numerical.png`: So sánh nghiệm giải tích Symbolic với phương pháp số RK45 và biểu đồ sai số tuyệt đối.
- `fig_sensitivity.png`: Khảo sát độ nhạy quỹ đạo theo tốc độ đốt nhiên liệu $R$ và vận tốc phụt khí $v'$.

Lưu ý: Sơ đồ vật lý hệ kín tại thời điểm $t$ và $t + dt$ được vẽ trực tiếp bằng vector TikZ trong `chapters/theoretical_background.tex`.
