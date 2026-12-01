# TÀI LIỆU HƯỚNG DẪN CHI TIẾT BTL VẬT LÝ 1 (PH1003)
## BÀI 4: XÁC ĐỊNH PHƯƠNG TRÌNH CHUYỂN ĐỘNG CỦA TÊN LỬA
> *Tài liệu nội bộ dành cho nhóm: Giải thích đề bài, hướng dẫn giải tay từng bước trên giấy và phân tích chi tiết từng dòng mã nguồn Python (phục vụ ôn tập & vấn đáp Q&A).*

---

## PHẦN 1: GIẢI THÍCH ĐỀ BÀI

### 1.1. Bản chất vật lý của bài toán
Khác với các bài toán cơ học quen thuộc (vật rắn có khối lượng $m$ không đổi, áp dụng trực tiếp $F = ma$), **tên lửa là một hệ cơ học có khối lượng biến thiên theo thời gian**.

Khi động cơ hoạt động, tên lửa đốt cháy nhiên liệu chứa bên trong và phụt dòng khí nóng về phía sau với vận tốc rất lớn so với thân tên lửa. Theo định luật III Newton (và bảo toàn động lượng), dòng khí phụt xuống tạo ra **lực đẩy phản lực hướng lên trên**, đồng thời làm tổng khối lượng tên lửa giảm dần theo thời gian.

Đề bài cho sẵn phương trình vi phân Định luật II Newton cho tên lửa chuyển động thẳng đứng hướng lên:

$$m \frac{dv}{dt} = -v' \frac{dm}{dt} - mg$$

### 1.2. Ý nghĩa vật lý và quy ước dấu của từng đại lượng
Chọn trục tọa độ $Oy$ **thẳng đứng hướng lên trên**, gốc $O$ tại mặt đất (hoặc bệ phóng).

| Ký hiệu | Ý nghĩa vật lý | Quy ước dấu / Đơn vị SI | Lưu ý quan trọng khi vấn đáp |
| :--- | :--- | :--- | :--- |
| $m(t)$ | Khối lượng tức thời của tên lửa tại thời điểm $t$ | $m(t) > 0$ ($\text{kg}$) | Bao gồm vỏ + tải trọng ($m_{\text{dry}}$) + nhiên liệu còn lại |
| $m_0$ | Khối lượng toàn phần ban đầu lúc $t = 0$ | $m_0 = m_{\text{dry}} + m_{\text{fuel}}$ ($\text{kg}$) | Mẫu báo cáo: $5000\,\text{kg}$ ($4000\,\text{kg}$ nhiên liệu + $1000\,\text{kg}$ vỏ) |
| $\dfrac{dm}{dt}$ | Tốc độ biến thiên khối lượng tên lửa | **ÂM** ($\dfrac{dm}{dt} < 0$, $\text{kg/s}$) | Vì khối lượng tên lửa **giảm** khi đốt nhiên liệu (mẫu: $-40\,\text{kg/s}$) |
| $R$ | Tốc độ đốt nhiên liệu (độ lớn) | **DƯƠNG**, $R = -\dfrac{dm}{dt} > 0$ ($\text{kg/s}$) | Dùng $R > 0$ giúp công thức gọn và tránh nhầm dấu âm (mẫu: $40\,\text{kg/s}$) |
| $v'$ | Độ lớn vận tốc dòng khí phụt **so với thân tên lửa** | **DƯƠNG** ($v' > 0$, $\text{m/s}$) | Hướng xuống dưới; vận tốc khí so với đất là $v_{\text{khí}} = v - v'$ |
| $v(t)$ | Vận tốc tên lửa so với mặt đất | $\text{m/s}$ | Ban đầu đứng yên trên bệ: $v(0) = v_0 = 0$ |
| $y(t)$ | Độ cao (tọa độ) của tên lửa so với gốc $O$ | $\text{m}$ | Vị trí ban đầu $y(0) = y_0$ (mẫu: $0\,\text{m}$) |
| $g$ | Gia tốc trọng trường | $9.81\,\text{m/s}^2$ | Giả thiết không đổi theo độ cao |
| $F_{\text{th}}$ | Lực đẩy phản lực (*Thrust*) | $F_{\text{th}} = -v'\dfrac{dm}{dt} = R v' > 0$ ($\text{N}$) | Do $\dfrac{dm}{dt} < 0$ nên dấu trừ phía trước làm $F_{\text{th}} > 0$ (hướng lên) |
| $t_{\text{burn}}$ | Thời gian cháy hết nhiên liệu | $t_{\text{burn}} = \dfrac{m_{\text{fuel}}}{R}$ ($\text{s}$) | Phương trình đề bài chỉ áp dụng trên đoạn $0 \le t \le t_{\text{burn}}$ |

### 1.3. Điều kiện rời bệ phóng (rất hay bị hỏi!)
Để tên lửa bay lên ngay tại $t = 0$, lực đẩy phản lực phải lớn hơn trọng lượng ban đầu:

$$a(0) = \frac{R v'}{m_0} - g > 0 \iff \frac{F_{\text{th}}}{m_0 g} = \frac{R v'}{m_0 g} > 1$$

Tỷ số $T/W_0 = \dfrac{R v'}{m_0 g}$ gọi là **tỷ số lực đẩy trên trọng lượng ban đầu** (*Thrust-to-Weight Ratio*).
- Nếu $T/W_0 < 1$: Tên lửa đứng yên trên bệ phóng (có thêm phản lực $N$ từ bệ đỡ nâng lên nên phương trình đề bài chưa áp dụng được!) cho tới khi đốt bớt nhiên liệu xuống mức $m^* = \frac{R v'}{g}$ mới cất cánh.
- Với bộ số mẫu: $F_{\text{th}} = 40 \times 2500 = 100\,000\,\text{N}$, $P_0 = 5000 \times 9.81 = 49\,050\,\text{N} \implies T/W_0 \approx 2.04 > 1$ (đủ điều kiện cất cánh ngay).

### 1.4. Các giả thiết lý tưởng hóa của mô hình
1. Tốc độ đốt nhiên liệu $R = -\frac{dm}{dt}$ không đổi và vận tốc phụt khí $v'$ không đổi.
2. Gia tốc trọng trường $g = 9.81\,\text{m/s}^2$ không đổi theo độ cao.
3. Bỏ qua lực cản khí động học của không khí.
4. Chuyển động thẳng đứng một chiều (1D), xem hệ quy chiếu mặt đất là quán tính.

### 1.5. Tóm tắt yêu cầu đề bài & phần nhóm làm mở rộng
- **Yêu cầu bắt buộc của đề:**
  1. Thiết lập và giải phương trình $m\frac{dv}{dt} = -v'\frac{dm}{dt} - mg$ để tìm $a(t), v(t), y(t)$.
  2. Xây dựng chương trình Python nhập vào các thông số ($dm/dt, m_0, m_{\text{fuel}}, y_0, v'$), dùng **Symbolic** (`SymPy`) tìm $y(t)$ và vẽ đồ thị.
  3. Trình bày báo cáo theo chuẩn ĐHBK TP.HCM (LaTeX, trích dẫn IEEE, bảng phân công).
- **Phần nhóm làm mở rộng (ăn trọn điểm phân loại 4.0đ):**
  1. Đối chiếu nghiệm giải tích **Symbolic (`SymPy`)** với nghiệm số **RK45 (`SciPy solve_ivp`)** → sai số cực đại chỉ $\sim 6 \times 10^{-7}\,\text{m}$.
  2. Mở rộng sang **giai đoạn bay quán tính** ($t > t_{\text{burn}}$) để tính độ cao cực đại $y_{\text{apogee}}$.
  3. **Khảo sát độ nhạy** ảnh hưởng của $R$ và $v'$ lên quỹ đạo và tổn thất trọng trường.
  4. Xây dựng **giao diện mô phỏng trực quan 3D** tương tác thời gian thực.

---

## PHẦN 2: CÁCH GIẢI TAY CHI TIẾT TRÊN GIẤY

Phần này trình bày đầy đủ từng bước biến đổi toán học như khi viết trên giấy thi hoặc trình bày trên bảng khi bảo vệ.

### Bước 1: Chứng minh phương trình $m\frac{dv}{dt} = -v'\frac{dm}{dt} - mg$

#### ⚠️ Cảnh báo sai lầm kinh điển (câu hỏi vấn đáp phổ biến nhất!)
Nhiều bạn nhầm tưởng áp dụng trực tiếp Định luật II Newton $F_{\text{ext}} = \frac{d(mv)}{dt}$ cho **riêng thân tên lửa**:

$$-mg \stackrel{\text{SAI}}{=} \frac{d(mv)}{dt} = m\frac{dv}{dt} + v\frac{dm}{dt}$$

**Tại sao SAI?**
1. Định lý $\vec{F}_{\text{ext}} = \frac{d\vec{P}}{dt}$ chỉ đúng cho một **hệ gồm cùng một tập hợp vật chất xác định** (không trao đổi khối lượng). Riêng thân tên lửa là **hệ hở** vì nó liên tục xả khí ra ngoài mang theo động lượng.
2. Về mặt toán lý, biểu thức $v\frac{dm}{dt}$ **vi phạm nguyên lý bất biến Galileo**: nếu người quan sát đổi sang hệ quy chiếu quán tính khác (đi với vận tốc $V$) thì $v$ đổi thành $v - V$ làm phương trình bị thay đổi dù gia tốc và lực không đổi!

#### ✅ Cách thiết lập đúng (chọn hệ khảo sát có tổng khối lượng không đổi)
Xét một **hệ khảo sát gồm cùng một lượng vật chất** có tổng khối lượng bằng $m$ (tên lửa + toàn bộ nhiên liệu đang có tại thời điểm $t$), theo dõi từ $t$ đến $t + dt$:

1. **Động lượng của hệ tại thời điểm $t$:**
   $$P(t) = m v$$

2. **Động lượng của cùng hệ đó tại thời điểm $t + dt$:**
   - Trong khoảng $dt$, tên lửa phụt ra một lượng khí có khối lượng $dm_{\text{khí}} = -dm > 0$ (vì $dm < 0$).
   - Thân tên lửa còn lại khối lượng $m + dm$ và có vận tốc mới $v + dv$.
   - Khối khí phụt ra có vận tốc đối với thân tên lửa là $-v'$ (hướng xuống), nên theo công thức cộng vận tốc Galileo, vận tốc đại số của khối khí đối với mặt đất là:
     $$v_{\text{khí}} = v - v'$$
   - Tổng động lượng của hệ (thân tên lửa + khối khí vừa phụt) lúc $t + dt$:
     $$P(t + dt) = (m + dm)(v + dv) + (-dm)(v - v')$$

3. **Tính độ biến thiên động lượng $dP = P(t + dt) - P(t)$:**
   Khai triển từng tích một cách cẩn thận:
   $$P(t + dt) = mv + m\,dv + v\,dm + dm\,dv - v\,dm + v'\,dm$$
   Triệt tiêu $+v\,dm$ và $-v\,dm$, rồi lấy $P(t+dt) - mv$:
   $$dP = m\,dv + v'\,dm + dm\,dv$$
   Vì $dm$ và $dv$ đều là vô cùng bé bậc nhất nên tích $dm\,dv$ là **vô cùng bé bậc hai**, bỏ qua được:
   $$dP = m\,dv + v'\,dm$$

4. **Áp dụng định lý biến thiên động lượng $\frac{dP}{dt} = F_{\text{ext}}$:**
   Ngoại lực duy nhất tác dụng lên hệ tổng khối lượng $m$ là trọng lực hướng xuống $F_{\text{ext}} = -mg$:
   $$\frac{dP}{dt} = m\frac{dv}{dt} + v'\frac{dm}{dt} = -mg$$
   Chuyển vế $v'\frac{dm}{dt}$ sang phải, ta thu được **đúng phương trình đề bài**:
   $$\boxed{m\frac{dv}{dt} = -v'\frac{dm}{dt} - mg}$$

---

### Bước 2: Tìm biểu thức khối lượng $m(t)$ và gia tốc $a(t)$

Đặt tốc độ đốt nhiên liệu hằng số $R = -\dfrac{dm}{dt} > 0$, hay $\dfrac{dm}{dt} = -R$.
Lấy tích phân từ $0$ đến $t$ với điều kiện đầu $m(0) = m_0$:

$$m(t) = m_0 - R t \qquad \left(0 \le t \le t_{\text{burn}} = \frac{m_{\text{fuel}}}{R}\right)$$

Thay $m(t) = m_0 - Rt$ và $-\dfrac{dm}{dt} = R$ vào phương trình chuyển động:

$$(m_0 - Rt)\frac{dv}{dt} = R v' - (m_0 - Rt)g$$

Chia hai vế cho $m_0 - Rt > 0$, thu được **biểu thức gia tốc tức thời $a(t)$**:

$$\boxed{a(t) = \frac{dv}{dt} = \frac{R v'}{m_0 - Rt} - g}$$

> **Nhận xét vật lý:** Đạo hàm $\dfrac{da}{dt} = \dfrac{R^2 v'}{(m_0 - Rt)^2} > 0$. Dù lực đẩy $R v'$ không đổi, do mẫu số $m_0 - Rt$ giảm dần nên gia tốc **tăng ngày càng nhanh** về cuối giai đoạn đốt nhiên liệu.

---

### Bước 3: Tích phân tìm phương trình vận tốc $v(t)$

Ta có $\dfrac{dv}{dt} = \dfrac{R v'}{m_0 - Rt} - g$. Tách biến và lấy tích phân hai vế từ $0$ đến $t$ (dùng biến giả $\tau$ để không nhầm với cận trên $t$), với $v(0) = v_0$:

$$\int_{v_0}^{v(t)} dv = \int_{0}^{t} \left(\frac{R v'}{m_0 - R\tau} - g\right) d\tau$$

$$v(t) - v_0 = v' \int_{0}^{t} \frac{R\,d\tau}{m_0 - R\tau} - g \int_{0}^{t} d\tau$$

**Tính tích phân thứ nhất bằng phương pháp đổi biến:**
- Đặt $u = m_0 - R\tau \implies du = -R\,d\tau \implies R\,d\tau = -du$.
- Đổi cận:
  - Khi $\tau = 0 \implies u = m_0$.
  - Khi $\tau = t \implies u = m_0 - Rt > 0$.
- Suy ra:
  $$\int_{0}^{t} \frac{R\,d\tau}{m_0 - R\tau} = -\int_{m_0}^{m_0 - Rt} \frac{du}{u} = \int_{m_0 - Rt}^{m_0} \frac{du}{u} = \Big[\ln u\Big]_{m_0 - Rt}^{m_0} = \ln\left(\frac{m_0}{m_0 - Rt}\right)$$

Thay lại vào biểu thức vận tốc, ta được **phương trình vận tốc $v(t)$ (phương trình Tsiolkovsky có trọng trường)**:

$$\boxed{v(t) = v_0 + v'\ln\left(\frac{m_0}{m_0 - Rt}\right) - gt}$$

- Khi tên lửa phóng từ trạng thái nghỉ ($v_0 = 0$): $v(t) = v'\ln\!\left(\dfrac{m_0}{m_0 - Rt}\right) - gt$.
- Số hạng $v'\ln\left(\frac{m_0}{m_0-Rt}\right)$ là độ tăng vận tốc lý tưởng trong không gian không trọng lực.
- Số hạng $-gt$ là **tổn thất vận tốc do trọng trường** (*gravity loss*).

---

### Bước 4: Tích phân tìm phương trình chuyển động $y(t)$

Vì $v(t) = \dfrac{dy}{dt}$, lấy tích phân hai vế từ $0$ đến $t$ với điều kiện đầu $y(0) = y_0$:

$$y(t) - y_0 = \int_{0}^{t} v_0\,d\tau + v' \underbrace{\int_{0}^{t} \ln\left(\frac{m_0}{m_0 - R\tau}\right) d\tau}_{I(t)} - \int_{0}^{t} g\tau\,d\tau$$

Hai tích phân đầu và cuối rất đơn giản:
$$\int_{0}^{t} v_0\,d\tau = v_0 t, \qquad \int_{0}^{t} g\tau\,d\tau = \frac{1}{2}gt^2$$

**Tính chi tiết tích phân logarit $I(t)$:**
Trước hết đổi dấu để đưa tỷ số về dạng gọn:
$$I(t) = \int_{0}^{t} \ln\left(\frac{m_0}{m_0 - R\tau}\right) d\tau = -\int_{0}^{t} \ln\left(1 - \frac{R\tau}{m_0}\right) d\tau$$

Đặt biến phụ:
$$s = 1 - \frac{R\tau}{m_0} \implies ds = -\frac{R}{m_0}\,d\tau \implies d\tau = -\frac{m_0}{R}\,ds$$

Đổi cận:
- $\tau = 0 \implies s = 1$.
- $\tau = t \implies s = 1 - \dfrac{Rt}{m_0} = \dfrac{m_0 - Rt}{m_0}$.

Thay vào $I(t)$ (hai dấu trừ triệt tiêu thành dấu cộng):
$$I(t) = \frac{m_0}{R} \int_{1}^{\frac{m_0 - Rt}{m_0}} \ln s\,ds$$

> **Nhắc lại cách tính nguyên hàm $\int \ln s\,ds$ bằng tích phân từng phần:**
> Đặt $u = \ln s \implies du = \frac{1}{s}\,ds$ và $dw = ds \implies w = s$.
> Khi đó: $\int \ln s\,ds = s\ln s - \int s \cdot \frac{1}{s}\,ds = s\ln s - s + C$.

Áp dụng cận trên và cận dưới:
$$\begin{aligned}
I(t) &= \frac{m_0}{R}\Big[s\ln s - s\Big]_{1}^{\frac{m_0 - Rt}{m_0}} \\
&= \frac{m_0}{R}\left[ \frac{m_0 - Rt}{m_0}\ln\left(\frac{m_0 - Rt}{m_0}\right) - \frac{m_0 - Rt}{m_0} - (1\cdot\ln 1 - 1) \right] \\
&= \frac{m_0}{R}\left[ \frac{m_0 - Rt}{m_0}\ln\left(\frac{m_0 - Rt}{m_0}\right) - 1 + \frac{Rt}{m_0} + 1 \right] \\
&= \frac{m_0 - Rt}{R}\ln\left(\frac{m_0 - Rt}{m_0}\right) + t
\end{aligned}$$

Thay $I(t)$ lại vào công thức $y(t)$, ta thu được **PHƯƠNG TRÌNH CHUYỂN ĐỘNG TƯỜNG MINH CỦA TÊN LỬA ($0 \le t \le t_{\text{burn}}$)**:

$$\boxed{y(t) = y_0 + v_0 t + v'\left[t + \frac{m_0 - Rt}{R}\ln\left(\frac{m_0 - Rt}{m_0}\right)\right] - \frac{1}{2}gt^2}$$

*(Lưu ý: vì $\frac{m_0 - Rt}{m_0} < 1$ nên $\ln\left(\frac{m_0 - Rt}{m_0}\right) < 0$; tuy nhiên tổng $t + \frac{m_0 - Rt}{R}\ln\left(\frac{m_0 - Rt}{m_0}\right)$ luôn **dương** với mọi $t > 0$!)*

---

### Bước 5: Ba phép kiểm tra nhanh kết quả trên giấy

1. **Kiểm tra đạo hàm ngược $y'(t) \stackrel{?}{=} v(t)$:**
   $$\begin{aligned}
   \frac{dy}{dt} &= v_0 + v'\left[1 + (-1)\ln\left(\frac{m_0-Rt}{m_0}\right) + \frac{m_0-Rt}{R}\cdot\frac{-R}{m_0-Rt}\right] - gt \\
   &= v_0 + v'\left[1 - \ln\left(\frac{m_0-Rt}{m_0}\right) - 1\right] - gt \\
   &= v_0 + v'\ln\left(\frac{m_0}{m_0 - Rt}\right) - gt = v(t) \quad \checkmark
   \end{aligned}$$

2. **Kiểm tra thứ nguyên ($[L]$: dài, $[M]$: khối lượng, $[T]$: thời gian):**
   - $[v' t] = [L\cdot T^{-1}][T] = [L]$.
   - $\left[v' \cdot \frac{m_0 - Rt}{R}\right] = [L\cdot T^{-1}] \cdot \frac{[M]}{[M\cdot T^{-1}]} = [L]$.
   - $\left[\frac{m_0 - Rt}{m_0}\right] = [1]$ (không thứ nguyên → đưa vào hàm $\ln$ hợp lệ).
   - $\left[\frac{1}{2}gt^2\right] = [L\cdot T^{-2}][T^2] = [L]$. Tất cả cùng thứ nguyên $[L]$ $\checkmark$.

3. **Kiểm tra giới hạn thời gian rất ngắn ($t \ll m_0/R$):**
   Đặt $x = \frac{Rt}{m_0} \ll 1$. Dùng khai triển Taylor $\ln(1 - x) \approx -x - \frac{x^2}{2}$:
   $$I(t) = t + \frac{m_0}{R}(1 - x)\ln(1 - x) \approx t + \frac{m_0}{R}(1 - x)\left(-x - \frac{x^2}{2}\right) \approx t + \frac{m_0}{R}\left(-x + \frac{x^2}{2}\right) = \frac{Rt^2}{2m_0}$$
   Thay vào $y(t)$:
   $$y(t) \approx y_0 + v_0 t + \frac{1}{2}\left(\frac{Rv'}{m_0} - g\right)t^2 = y_0 + v_0 t + \frac{1}{2}a(0)t^2 \quad \checkmark$$
   Đúng bằng công thức chuyển động thẳng nhanh dần đều với gia tốc $a(0)$!

---

### Bước 6: Giai đoạn bay quán tính ($t > t_{\text{burn}}$) và tính thử bằng số mẫu

Khi nhiên liệu cháy hết tại $t = t_{\text{burn}} = \dfrac{m_{\text{fuel}}}{R}$, lực đẩy bằng $0$, khối lượng còn lại cố định là $m_{\text{dry}} = m_0 - m_{\text{fuel}}$. Tên lửa chuyển sang bài toán **vật ném thẳng đứng lên trên** với gia tốc không đổi $a = -g$:

- Vận tốc khi tắt máy: $v_{\text{burn}} = v(t_{\text{burn}}) = v_0 + v'\ln\left(\dfrac{m_0}{m_{\text{dry}}}\right) - g t_{\text{burn}}$
- Độ cao khi tắt máy: $y_{\text{burn}} = y(t_{\text{burn}})$
- Thời gian bay thêm đến đỉnh (khi $v = 0$): $t_{\text{coast}} = \dfrac{v_{\text{burn}}}{g}$
- Thời điểm đạt đỉnh: $t_{\text{apogee}} = t_{\text{burn}} + t_{\text{coast}}$
- Độ cao cực đại: $y_{\text{apogee}} = y_{\text{burn}} + \dfrac{v_{\text{burn}}^2}{2g}$

#### Kiểm chứng nhanh với bộ thông số mẫu trong báo cáo
$m_0 = 5000\,\text{kg}$, $m_{\text{fuel}} = 4000\,\text{kg} \Rightarrow m_{\text{dry}} = 1000\,\text{kg}$, $R = 40\,\text{kg/s}$, $v' = 2500\,\text{m/s}$, $y_0 = 0$, $v_0 = 0$, $g = 9.81\,\text{m/s}^2$:

- $t_{\text{burn}} = \dfrac{4000}{40} = 100\,\text{s}$
- $a(0) = \dfrac{40 \times 2500}{5000} - 9.81 = 20 - 9.81 = \mathbf{10.19\,\text{m/s}^2}$ ($\approx 1.04g$)
- $a(100) = \dfrac{40 \times 2500}{1000} - 9.81 = 100 - 9.81 = \mathbf{90.19\,\text{m/s}^2}$ ($\approx 9.19g$, quá tải $n = 10.19$)
- $v_{\text{burn}} = 2500 \ln(5) - 9.81 \times 100 \approx 4023.59 - 981 = \mathbf{3042.59\,\text{m/s}}$
- $y_{\text{burn}} = 2500\left[100 + \dfrac{1000}{40}\ln\left(\dfrac{1}{5}\right)\right] - \dfrac{1}{2}(9.81)(100^2) \approx 149\,410.13 - 49\,050 = \mathbf{100\,360.13\,\text{m} \approx 100.36\,\text{km}}$
- $t_{\text{coast}} = \dfrac{3042.59}{9.81} \approx \mathbf{310.15\,\text{s}} \implies t_{\text{apogee}} \approx \mathbf{410.15\,\text{s}}$
- $y_{\text{apogee}} = 100\,360.13 + \dfrac{3042.59^2}{2 \times 9.81} \approx 100\,360.13 + 471\,834.00 = \mathbf{572\,194.13\,\text{m} \approx 572.19\,\text{km}}$

---

## PHẦN 3: GIẢI THÍCH TỪNG DÒNG CODE PYTHON

### 3.1. Kiến trúc tổng quan file `scripts/rocket_simulation.py`

```
[1] Nhập tham số (m0, m_fuel, dm/dt, v', y0) & kiểm tra điều kiện rời bệ (R*v' > m0*g)
        │
        ▼
[2] Hàm solve_rocket_symbolic() dùng SymPy:
    - Khai báo biến ký hiệu t, m0, R, vp, g, v0, y0, s
    - Lập a(t), tích phân đổi biến sang s = m0 - R*tau > 0 tìm v(t), y(t)
    - Tự kiểm chứng bằng 5 lệnh assert (đạo hàm ngược, điều kiện đầu, khớp công thức)
        │
        ▼
[3] Thay số + chuyển sang hàm tính toán nhanh NumPy bằng sp.lambdify()
        │
        ▼
[4] Giải số phương trình vi phân gốc bằng SciPy RK45 (solve_ivp) & đo sai số |Δy|, |Δv|
        │
        ▼
[5] Tính giai đoạn bay quán tính (t_coast, y_apo) -> In báo cáo -> Vẽ 2 đồ thị -> Xuất bảng LaTeX
```

---

### 3.2. Giải thích từng dòng `scripts/rocket_simulation.py` (Dòng 1 → 154)

#### Khối A: Khai báo thư viện và hằng số (Dòng 1–13)
- **Dòng 1–6:** Chuỗi tài liệu (*docstring*) mô tả mục đích chương trình và các giả thiết vật lý.
- **Dòng 7 (`import os`):** Dùng để tạo thư mục `figures/` và `tables/` tự động (`os.makedirs`).
- **Dòng 8 (`import numpy as np`):** Tính toán mảng số thực tốc độ cao (tạo lưới thời gian `linspace`, `arange`, trị tuyệt đối `np.abs`).
- **Dòng 9 (`import sympy as sp`):** Thư viện **toán học ký hiệu (Symbolic)** — cốt lõi của đề bài, giúp máy tính biến đổi công thức đại số, tích phân và đạo hàm dưới dạng chữ cái giống giải tay.
- **Dòng 10 (`from scipy.integrate import solve_ivp`):** Bộ giải số phương trình vi phân thường (ODE) với thuật toán Runge–Kutta bậc 5(4) Dormand–Prince (`RK45`) dùng để kiểm chứng chéo kết quả Symbolic.
- **Dòng 11 (`import matplotlib.pyplot as plt`):** Vẽ đồ thị 2D khoa học và xuất ảnh PNG.
- **Dòng 13 (`G = 9.81`):** Gia tốc trọng trường chuẩn $g = 9.81\,\text{m/s}^2$.

#### Khối B: Hàm giải ký hiệu `solve_rocket_symbolic()` (Dòng 16–48)
- **Dòng 23 (`t = sp.symbols("t", real=True, nonnegative=True)`):** Khai báo biến thời gian ký hiệu $t \in \mathbb{R}, t \ge 0$.
- **Dòng 24 (`m0, R, vp, g, v0, y0 = sp.symbols(..., positive=True)`):** Khai báo các tham số vật lý dương. Khai báo `positive=True` giúp SymPy đơn giản hóa biểu thức logarit chính xác. *(Chú ý: về sau khi thay số $v_0 = 0, y_0 = 0$ vào biểu thức đã đơn giản hóa vẫn hoàn toàn hợp lệ vì không có phép chia cho $v_0$ hay $y_0$).*
- **Dòng 25 (`s = sp.symbols("s", positive=True)`):** Khai báo biến khối lượng tức thời $s = m(\tau) = m_0 - R\tau > 0$.
- **Dòng 27 (`m_lo = m0 - R * t`):** Biểu thức khối lượng tại cận trên $t$ (tức cận dưới của biến $s$).
- **Dòng 28 (`a_expr = R * vp / (m0 - R * t) - g`):** Biểu thức gia tốc $a(t) = \frac{Rv'}{m_0 - Rt} - g$ rút trực tiếp từ $m\frac{dv}{dt} = Rv' - mg$.
- **Dòng 29–31 (`v_of_s = ...`, `v_expr = v_of_s.subs(s, m_lo)`):**
  - 💡 **Điểm ăn điểm kỹ thuật (rất dễ được thầy hỏi!):** Nếu yêu cầu SymPy tích phân trực tiếp $\int_0^t \frac{Rv'}{m_0 - R\tau}\,d\tau$, SymPy không tự biết $m_0 - Rt > 0$ nên thường trả về biểu thức chứa $\ln(Rt - m_0) + i\pi$ (dính số ảo $i$ khi tính bằng NumPy!).
  - Do đó, code đổi biến sang $s = m_0 - R\tau > 0$ ($d\tau = -ds/R$): vận tốc theo $s$ là $v(s) = v_0 + v'\ln(m_0/s) - g(m_0 - s)/R$, sau đó `.subs(s, m_lo)` thay $s = m_0 - Rt$ để có $v(t)$ hoàn toàn là hàm thực!
- **Dòng 32–33 (`y_expr = y0 + sp.integrate(v_of_s, (s, m_lo, m0)) / R`):**
  - Vì $d\tau = -\frac{ds}{R}$, tích phân $\int_0^t v(\tau)\,d\tau = -\frac{1}{R}\int_{m_0}^{m_0-Rt} v(s)\,ds = +\frac{1}{R}\int_{m_0-Rt}^{m_0} v(s)\,ds$.
  - `sp.integrate(v_of_s, (s, m_lo, m0))` gọi bộ tích phân ký hiệu của SymPy tự tính nguyên hàm $\int \ln(m_0/s)\,ds$ mà **không bao giờ phát sinh số phức**!
- **Dòng 36–37 (`def is_zero(expr): ...`):** Hàm phụ trợ kiểm tra xem hai biểu thức ký hiệu có đồng nhất bằng nhau không: khai triển (`sp.expand`), tách logarit của tích/thương (`sp.expand_log(..., force=True)` vì $m_0 - Rt > 0$), rồi rút gọn (`sp.simplify`) xem có bằng `0`.
- **Dòng 39–42 (4 lệnh `assert` tự kiểm chứng vật lý):**
  - Dòng 39: Kiểm tra $\frac{d}{dt}v(t) \equiv a(t)$ bằng `sp.diff(v_expr, t)`.
  - Dòng 40: Kiểm tra $\frac{d}{dt}y(t) \equiv v(t)$ bằng `sp.diff(y_expr, t)`.
  - Dòng 41–42: Kiểm tra điều kiện ban đầu $v(0) = v_0$ và $y(0) = y_0$ bằng `.subs(t, 0)`.
- **Dòng 44–47 (`y_ref = ...`, `assert is_zero(y_expr - y_ref)`):** Đối chiếu trực tiếp kết quả SymPy tự tích phân với công thức giải tay trong Chương 3 báo cáo (dùng `sp.Rational(1, 2)` để giữ phân số chính xác $\frac{1}{2}$ thay vì số thập phân `0.5`).
- **Dòng 48:** Trả về biến $t$, bộ 6 tham số ký hiệu, và 3 biểu thức $a(t), v(t), y(t)$.

#### Khối C: Hàm nhập liệu & Kiểm tra điều kiện vật lý (Dòng 51–74)
- **Dòng 51–53 (`get_input_float`):** Hỏi người dùng nhập số thực từ bàn phím; nếu nhấn Enter bỏ trống thì tự động lấy giá trị mặc định `default_val` (giúp demo trên lớp rất nhanh, không sợ gõ nhầm!).
- **Dòng 57–62:** Nhận các tham số đúng theo nhiệm vụ đề bài: $m_0$ (`5000`), $m_{\text{fuel}}$ (`4000`), $dm/dt$ (`-40`, số âm), $v'$ (`2500`), $y_0$ (`0`), đặt $v_0 = 0$.
- **Dòng 64 (`R_val = abs(dm_dt_val)`):** Lấy độ lớn tốc độ đốt $R = |dm/dt| > 0$.
- **Dòng 65–66:** Kiểm tra tính hợp lệ của khối lượng: phải có $R > 0$ và $0 < m_{\text{fuel}} < m_0$ (khối lượng khô $m_{\text{dry}} > 0$). Nếu sai thì ném lỗi `ValueError`.
- **Dòng 67–71:** Kiểm tra **điều kiện rời bệ phóng**: tính lực đẩy `thrust = R * vp` và trọng lượng ban đầu `weight0 = m0 * G`. Nếu `thrust <= weight0` ($T/W_0 \le 1$) thì dừng chương trình và báo rõ lực đẩy không thắng nổi trọng lượng tại $t = 0$.
- **Dòng 73–74:** Tính khối lượng khô `m_dry_val = m0_val - m_fuel_val` và thời gian cháy `t_burn = m_fuel_val / R_val`.

#### Khối D: Thay số và số hóa bằng `lambdify` (Dòng 75–88)
- **Dòng 75–77:** Gọi `solve_rocket_symbolic()` lấy biểu thức tổng quát và lập từ điển `subs_map` ánh xạ từng ký hiệu sang giá trị số người dùng nhập.
- **Dòng 79–81:** In công thức giải tích $a(t), v(t), y(t)$ ra màn hình console.
- **Dòng 83–85 (`sp.lambdify(t, expr.subs(subs_map), "numpy")`):** Biến biểu thức ký hiệu SymPy thành hàm Python dùng trực tiếp phép toán mảng NumPy (nhanh gấp hàng nghìn lần so với `.subs(t, val).evalf()` trong vòng lặp!).
- **Dòng 87–88:** Tạo mảng 501 mốc thời gian đều từ $0$ đến $t_{\text{burn}}$ (`np.linspace(0.0, t_burn, 501)`, bước $0.2\,\text{s}$), tính toàn bộ mảng giá trị `a_vals`, `v_vals`, `y_vals`.

#### Khối E: Đối chiếu bằng Phương pháp tính RK45 (Dòng 90–98)
- **Dòng 91–93 (`ode_rhs(ti, state)`):** Biểu diễn phương trình vi phân cấp 2 $y'' = \frac{Rv'}{m_0 - Rt} - g$ dưới dạng **hệ 2 phương trình vi phân cấp 1** cho vector trạng thái `state = [y, v]`:
  $$\frac{d}{dt}\begin{bmatrix} y \\ v \end{bmatrix} = \begin{bmatrix} v \\ \dfrac{R v'}{m_0 - R t} - g \end{bmatrix}$$
- **Dòng 95–96 (`solve_ivp(...)`):** Gọi thuật toán **Runge–Kutta Dormand–Prince bậc 5(4) (`RK45`)** tích phân số từ $t = 0$ đến $t_{\text{burn}}$, điều kiện đầu `[y0, v0]`, lấy mẫu tại đúng `t_grid`, với sai số tương đối `rtol=1e-11` và sai số tuyệt đối `atol=1e-13`.
- **Dòng 97–98 (`err_y`, `err_v`):** Tính sai số tuyệt đối tại từng thời điểm giữa nghiệm giải tích Symbolic và nghiệm số RK45 (`sol.y[0]` là mảng độ cao, `sol.y[1]` là mảng vận tốc).

#### Khối F: Giai đoạn bay quán tính và in tóm tắt kết quả (Dòng 100–109)
- **Dòng 101:** Lấy vận tốc $v_{\text{burn}}$ và độ cao $y_{\text{burn}}$ ở phần tử cuối cùng `[-1]` (tại $t = t_{\text{burn}}$).
- **Dòng 102–103:** Áp dụng công thức ném thẳng đứng sau khi tắt máy: $t_{\text{coast}} = v_{\text{burn}}/g$ và $y_{\text{apo}} = y_{\text{burn}} + v_{\text{burn}}^2/(2g)$.
- **Dòng 105–109:** In toàn bộ các chỉ số đặc trưng ($t_{\text{burn}}, m_{\text{dry}}, T/W_0, a(0), a(t_{\text{burn}}), v_{\text{burn}}, y_{\text{burn}}, t_{\text{coast}}, y_{\max}, t_{\max}$ và sai số cực đại Symbolic vs RK45).

#### Khối G: Vẽ đồ thị Matplotlib & Xuất bảng LaTeX (Dòng 111–154)
- **Dòng 111–112:** Tạo sẵn thư mục `figures/` và `tables/` nếu chưa tồn tại (`exist_ok=True`).
- **Dòng 115–127 (Hình 1 — `fig_kinematics.png`):**
  - `plt.subplots(3, 1, figsize=(7.5, 8.0), sharex=True)` tạo 3 biểu đồ xếp dọc dùng chung trục hoành thời gian $t$: trên cùng là $a(t)$, giữa là $v(t)$, dưới là $y(t)$ đổi ra $\text{km}$ (`y_vals / 1000.0`).
  - Vòng lặp `for a_ in ax` bật lưới nét đứt mờ (`alpha=0.4`); `fig.tight_layout()` tự căn lề chống chồng chữ; `fig.savefig(..., dpi=200)` xuất ảnh.
- **Dòng 130–141 (Hình 2 — `fig_symbolic_vs_numerical.png`):**
  - Biểu đồ trên (`ax2[0]`): vẽ đường liền nét Symbolic và các chấm tròn rời rạc mỗi 25 điểm (`[::25]`) của RK45 để thấy hai đường trùng khít.
  - Biểu đồ dưới (`ax2[1]`): dùng thang logarit trục tung `semilogy` để quan sát sai số cực nhỏ ($10^{-11} \to 10^{-7}\,\text{m}$); cộng thêm `1e-18` để tránh $\log(0)$ nếu sai số bằng đúng 0.
- **Dòng 143–148:** Vòng lặp chạy qua từng mốc cách nhau $10\,\text{s}$ (`0, 10, 20, ..., 100`), định dạng thành dòng bảng LaTeX (`t & a & v & y \\`) và ghi ra tệp riêng `tables/tab_kinematics_data_generated.tex` để đối chiếu.
- **Dòng 150 (`plt.show()`):** Hiển thị cửa sổ đồ thị tương tác khi chạy trực tiếp trên máy.
- **Dòng 153–154 (`if __name__ == "__main__": main()`):** Đảm bảo hàm `main()` chỉ chạy khi thực thi trực tiếp file này (không tự chạy nếu file bị import làm module).

---

### 3.3. Giải thích nhanh file mở rộng `scripts/sensitivity_analysis.py` (Dòng 1–54)
- **Dòng 6:** Giữ cố định $g = 9.81$, $m_0 = 5000\,\text{kg}$, $m_{\text{fuel}} = 4000\,\text{kg}$.
- **Dòng 9–17 (`metrics(R, vp)`):** Hàm tính nhanh toàn bộ chỉ số ($t_{\text{burn}}, a(0), a(t_{\text{burn}}), v_{\text{burn}}, y_{\text{burn}}, y_{\text{apogee}}, t_{\text{apogee}}$) ứng với một cặp $(R, v')$ bất kỳ.
- **Dòng 20–25 (`trajectory(c)`):** Sinh 400 điểm cho giai đoạn đốt nhiên liệu ($t_1 \in [0, t_{\text{burn}}]$) và 400 điểm cho giai đoạn bay quán tính ($t_2 \in [t_{\text{burn}}, t_{\text{apogee}}]$).
- **Dòng 29–30:** Chạy 2 nhóm khảo sát:
  - `group1`: đổi $R \in \{25, 40, 60, 80\}\,\text{kg/s}$ (giữ $v' = 2500\,\text{m/s}$) → thấy rõ hiệu ứng giảm **tổn thất trọng trường** $-g t_{\text{burn}}$ nhưng đổi lại tăng quá tải cuối kỳ.
  - `group2`: đổi $v' \in \{2000, 2500, 3000\}\,\text{m/s}$ (giữ $R = 40\,\text{kg/s}$) → thấy hiệu quả vượt trội của vận tốc phụt khí $v'$ (liên hệ xung riêng $I_{\text{sp}} = v'/g$).
- **Dòng 36–50:** Vẽ 2 biểu đồ cạnh nhau dùng chung trục độ cao (`sharey=True`), đánh dấu điểm tắt động cơ bằng chấm tròn `"o"`, rồi lưu ra `figures/fig_sensitivity.png`.
