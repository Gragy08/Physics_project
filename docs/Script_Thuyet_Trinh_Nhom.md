# KỊCH BẢN THUYẾT TRÌNH NHÓM & BỘ CÂU HỎI VẤN ĐÁP (Q&A)
## BTL VẬT LÝ 1 (PH1003) — BÀI 4: XÁC ĐỊNH PHƯƠNG TRÌNH CHUYỂN ĐỘNG CỦA TÊN LỬA

> **Mục tiêu thời lượng:** 11 phút trình bày + 3–4 phút vấn đáp Q&A (đúng quy định tối đa 15 phút của Bộ môn).  
> **File trình chiếu:** `Slide_BTL_VatLy1_Bai4_TenLua.pptx` (14 slides, 16:9).  
> **File demo trực tiếp:** `frontend/index.html` (mở sẵn trên Chrome/Edge trước khi lên thuyết trình) + `scripts/rocket_simulation.py`.

---

## BẢNG PHÂN CÔNG THỜI LƯỢNG THUYẾT TRÌNH (5 THÀNH VIÊN)

| Vai | Thành viên | Slide phụ trách | Nội dung chính | Thời lượng |
| :--- | :--- | :--- | :--- | :--- |
| **Người 1** | Nhóm trưởng | Slide 1 → 4 | Mở đầu, giới thiệu nhóm, đặt vấn đề & mục tiêu | ~2 phút |
| **Người 2** | Lý thuyết & Giải tích | Slide 5 → 8 | Thiết lập PT hệ kín, điều kiện rời bệ, nghiệm giải tích & bay quán tính | ~3 phút |
| **Người 3** | Lập trình Python | Slide 9 → 11 | Code SymPy + RK45, kết quả động học & kiểm chứng sai số | ~2.5 phút |
| **Người 4** | Độ nhạy & Demo 3D | Slide 12 → 13 | Khảo sát độ nhạy $R, v'$ & **Demo trực tiếp FE 3D WebGL** | ~2.5 phút |
| **Người 5** | Tổng kết & Điều phối | Slide 14 | Kết luận, giới hạn mô hình, cảm ơn & điều phối Q&A | ~1 phút |

*(Nếu nhóm có 4 thành viên, Người 1 kiêm luôn Slide 14.)*

---

## PHẦN 1: KỊCH BẢN LỜI THOẠI CHI TIẾT TỪNG SLIDE

### 👤 NGƯỜI 1 — MỞ ĐẦU & ĐẶT VẤN ĐỀ (Slide 1 – 4 | ~2 phút)

#### **Slide 1 — Trang bìa** *(20 giây)*
> *"Dạ em xin kính chào quý Thầy Cô và các bạn sinh viên lớp PH1003. Hôm nay, nhóm [XX] chúng em rất vinh dự được trình bày báo cáo Bài tập lớn môn Vật lý 1 với đề tài **Bài 4: Xác định phương trình chuyển động của tên lửa** dưới sự hướng dẫn của Thầy/Cô [Tên GVHD]."*

#### **Slide 2 — Phân công nhiệm vụ** *(20 giây)*
> *"Nhóm chúng em gồm [5] thành viên với sự phân công rõ ràng từ cơ sở lý thuyết, giải tích, lập trình Python SymPy/RK45, khảo sát độ nhạy kết hợp mô phỏng 3D cho tới hoàn thiện báo cáo LaTeX và slide. Tất cả thành viên đều hoàn thành 100% phần việc được giao."*

#### **Slide 3 — Nội dung báo cáo** *(20 giây)*
> *"Bài trình bày của nhóm gói gọn trong 5 phần chính: Đầu tiên là Đặt vấn đề; thứ hai là Cơ sở lý thuyết; thứ ba là Nghiệm giải tích và mở rộng bay quán tính; thứ tư là Triển khai Python kiểm chứng bằng RK45; và cuối cùng là Khảo sát độ nhạy tham số kết hợp Demo trực tiếp ứng dụng mô phỏng 3D."*

#### **Slide 4 — Đặt vấn đề & Mục tiêu** *(60 giây)*
> *"Thưa Thầy Cô, trong cơ học đại cương, chúng ta quen thuộc với vật rắn có khối lượng $m$ không đổi và áp dụng trực tiếp $F = ma$. Tuy nhiên, **tên lửa là hệ cơ học có khối lượng biến thiên**: động cơ đốt cháy nhiên liệu và phụt dòng khí nóng ra đuôi, vừa tạo lực đẩy vừa làm khối lượng giảm liên tục. Vì vậy, ngay cả khi lực đẩy giữ không đổi, gia tốc của tên lửa vẫn tăng phi tuyến rất mạnh.*
> *Từ phương trình Định luật II Newton trong đề bài $m\frac{dv}{dt} = -v'\frac{dm}{dt} - mg$, nhóm đặt ra 4 mục tiêu: chứng minh chặt chẽ phương trình, giải tích tường minh $a(t), v(t), y(t)$, lập trình tự động hóa bằng Python SymPy kèm kiểm chứng số RK45, và cuối cùng là phân tích độ nhạy tham số kết hợp giao diện trực quan 3D.*
> *Sau đây em xin nhường lời cho bạn **[Tên Người 2]** trình bày phần Cơ sở lý thuyết và Nghiệm giải tích."*

---

### 👤 NGƯỜI 2 — CƠ SỞ LÝ THUYẾT & NGHIỆM GIẢI TÍCH (Slide 5 – 8 | ~3 phút)

#### **Slide 5 — Thiết lập phương trình từ hệ kín** *(55 giây)*
> *"Xin chào Thầy Cô và các bạn. Khi thiết lập phương trình tên lửa, một **sai lầm kinh điển** là áp dụng thẳng $F = \frac{d(mv)}{dt} = m\frac{dv}{dt} + v\frac{dm}{dt}$ cho riêng thân tên lửa. Cách viết này sai vì thân tên lửa là hệ hở trao đổi khối lượng, và số hạng $v\frac{dm}{dt}$ vi phạm nguyên lý bất biến Galileo.*
> *Để thiết lập đúng, như sơ đồ bên trái, nhóm chọn một **hệ khảo sát có tổng khối lượng cố định $m$** gồm tên lửa và phần khí vừa phụt ra trong khoảng thời gian $dt$. Tại thời điểm $t$, động lượng là $P(t) = mv$. Tại $t + dt$, phần khí khối lượng $-dm > 0$ thoát xuống với vận tốc so với đất là $v - v'$, còn thân tên lửa khối lượng $m + dm$ đạt vận tốc $v + dv$.*
> *Khai triển độ biến thiên $dP$, bỏ qua vô cùng bé bậc hai $dm\,dv$, và đặt $\frac{dP}{dt}$ bằng ngoại lực trọng trường $-mg$, ta thu được chính xác phương trình đề bài, trong đó lực đẩy phản lực $F_{\text{th}} = -v'\frac{dm}{dt} = Rv' > 0$ hướng thẳng đứng lên trên."*

#### **Slide 6 — Điều kiện rời bệ & Giả thiết** *(35 giây)*
> *"Đặt tốc độ đốt không đổi $R = -\frac{dm}{dt} > 0$, khối lượng giảm tuyến tính $m(t) = m_0 - Rt$ trong suốt thời gian cháy $t_{\text{burn}} = m_{\text{fuel}}/R$.*
> *Để tên lửa rời bệ ngay tại $t = 0$, tỷ số lực đẩy trên trọng lượng ban đầu $T/W_0 = \frac{Rv'}{m_0 g}$ bắt buộc phải lớn hơn 1. Nhóm chọn bộ thông số minh họa: $m_0 = 5000\text{ kg}$ (gồm $4000\text{ kg}$ nhiên liệu), $R = 40\text{ kg/s}$, $v' = 2500\text{ m/s}$, cho $T/W_0 = 2.04 > 1$ và $t_{\text{burn}} = 100\text{ s}$. Bên phải là 4 giả thiết lý tưởng hóa của mô hình mà nhóm sẽ đánh giá lại ở phần cuối."*

#### **Slide 7 — Nghiệm giải tích $a(t), v(t), y(t)$** *(50 giây)*
> *"Từ phương trình vi phân, chia hai vế cho $m(t)$ ta có gia tốc $a(t) = \frac{Rv'}{m_0 - Rt} - g$. Do mẫu số giảm dần nên gia tốc tăng đơn điệu và tăng vọt về cuối giai đoạn đốt.*
> *Lấy tích phân lần thứ nhất theo phương pháp đổi biến $u = m_0 - R\tau$, ta thu được phương trình vận tốc Tsiolkovsky có trọng trường: $v(t) = v_0 + v'\ln\left(\frac{m_0}{m_0 - Rt}\right) - gt$. Số hạng $-gt$ chính là **tổn thất vận tốc do trọng trường**.*
> *Tích phân tiếp lần thứ hai với nguyên hàm $\int \ln s\,ds = s\ln s - s$, ta thu được phương trình chuyển động đóng $y(t)$ như khung màu cam. Nhóm đã kiểm tra tính nhất quán về thứ nguyên và khai triển ở thời gian ngắn $t \ll m_0/R$ cho ra đúng chuyển động nhanh dần đều với gia tốc $a(0)$."*

#### **Slide 8 — Mở rộng giai đoạn bay quán tính** *(40 giây)*
> *"Để đánh giá trọn vẹn hiệu quả phóng, nhóm mở rộng khảo sát giai đoạn bay quán tính sau khi tắt máy ($t > t_{\text{burn}}$). Lúc này lực đẩy bằng 0, tên lửa chuyển động như vật ném thẳng đứng với gia tốc $a = -g$.*
> *Như biểu đồ bên trái, với bộ số mẫu, động cơ tắt ở giây thứ 100 tại độ cao **100.36 km** với vận tốc **3042.6 m/s**. Nhờ động năng lớn này, tên lửa tiếp tục bay quán tính thêm hơn 310 giây, vươn tới độ cao cực đại lý tưởng **572.19 km** tại $t = 410.15\text{ s}$.*
> *Tiếp theo, bạn **[Tên Người 3]** sẽ trình bày cách hiện thực hóa bài toán bằng Python và kiểm chứng độ chính xác."*

---

### 👤 NGƯỜI 3 — TRIỂN KHAI PYTHON & KIỂM CHỨNG (Slide 9 – 11 | ~2.5 phút)

#### **Slide 9 — Kiến trúc chương trình Python** *(55 giây)*
> *"Thưa Thầy Cô, để đáp ứng yêu cầu dùng công cụ Symbolic của đề bài, nhóm xây dựng chương trình `rocket_simulation.py` theo quy trình 5 bước trên hình: Nhập liệu → Kiểm tra điều kiện rời bệ $T/W_0 > 1$ → Giải ký hiệu bằng **SymPy** → Đối chiếu nghiệm số bằng **SciPy RK45** → Xuất đồ thị và bảng số liệu LaTeX.*
> *Nhóm xin nhấn mạnh một xử lý kỹ thuật quan trọng trong SymPy: nếu tích phân trực tiếp theo thời gian $t$, SymPy không tự biết $m_0 - Rt > 0$ nên có thể sinh nhánh logarit phức $\ln(Rt - m_0) + i\pi$. Do đó nhóm đổi biến sang khối lượng tức thời dương $s = m_0 - R\tau > 0$ rồi tích phân, kết hợp 5 lệnh `assert` tự kiểm tra đạo hàm ngược $dv/dt = a$, $dy/dt = v$ và dùng `lambdify` để tính toán tốc độ cao trên NumPy."*

#### **Slide 10 — Kết quả động học $a(t), v(t), y(t)$** *(50 giây)*
> *"Đây là 3 đồ thị động học thu được trong 100 giây đốt nhiên liệu. Có 3 điểm vật lý nổi bật:*
> *Thứ nhất, gia tốc tăng gần **9 lần**, từ $10.19$ lên $90.19\text{ m/s}^2$, làm đường cong vận tốc và độ cao uốn cong rất mạnh ở nửa sau.*
> *Thứ hai, hệ số quá tải vật thể bên trong cảm nhận là $n = (a+g)/g$, tăng từ $2.04g$ lên tới **$10.19g$** — đây là lý do tên lửa thực tế phải giảm lực đẩy (throttle down) ở cuối kỳ để bảo vệ thiết bị và phi hành gia.*
> *Thứ ba, nếu không có trọng lực, tên lửa đạt $4023.6\text{ m/s}$, nên trọng trường đã lấy mất $981\text{ m/s}$, tức gần **24.4%** độ tăng vận tốc lý tưởng."*

#### **Slide 11 — Kiểm chứng chéo: Symbolic vs RK45** *(45 giây)*
> *"Để khẳng định lời giải giải tích không có bất kỳ sai sót biến đổi nào, nhóm đưa phương trình vi phân gốc vào bộ giải số **Runge–Kutta bậc 5(4) Dormand–Prince (RK45)** với dung sai `rtol = 1e-11`.*
> *Hình (a) cho thấy các điểm chấm tròn RK45 nằm trùng khít lên đường giải tích Symbolic. Hình (b) biểu diễn sai số tuyệt đối trên thang logarit: xuyên suốt hành trình hơn 100 km, sai số độ cao cực đại chỉ khoảng **$6.0 \times 10^{-7}\text{ m}$** (chưa đến 1 micromet) và sai số vận tốc chỉ **$10^{-7}\text{ m/s}$**.*
> *Tiếp theo, mời bạn **[Tên Người 4]** phân tích khảo sát độ nhạy tham số và trình diễn mô phỏng 3D trực tiếp."*

---

### 👤 NGƯỜI 4 — KHẢO SÁT ĐỘ NHẠY & LIVE DEMO 3D (Slide 12 – 13 | ~2.5 phút)

#### **Slide 12 — Khảo sát độ nhạy $R$ và $v'$** *(55 giây)*
> *"Giữ nguyên khối lượng $m_0 = 5000\text{ kg}$ và $4000\text{ kg}$ nhiên liệu, nhóm khảo sát hai kịch bản:*
> *Ở hình (a), khi tăng tốc độ đốt $R$ từ $25$ lên $80\text{ kg/s}$, thời gian cháy rút ngắn từ $160\text{ s}$ xuống $50\text{ s}$. Nhờ giảm mạnh tổn thất trọng trường $g t_{\text{burn}}$, độ cao cực đại vọt lên **+66%** (từ $420$ lên $699\text{ km}$). Tuy nhiên, cái giá phải trả là quá tải cuối kỳ nhảy vọt lên tới **$20.4g$**!*
> *Ở hình (b), khi tăng vận tốc phụt khí $v'$ thêm chỉ **20%** (từ $2500$ lên $3000\text{ m/s}$), độ cao đỉnh tăng tới **+54%** (lên gần $885\text{ km}$) mà thời gian cháy vẫn giữ nguyên. Điều này giải thích vì sao tối ưu hóa vận tốc phụt khí — tức xung riêng $I_{\text{sp}} = v'/g$ — luôn là ưu tiên hàng đầu trong kỹ thuật động cơ tên lửa."*

#### **Slide 13 — Live Demo giao diện mô phỏng 3D WebGL** *(90 giây — CHUYỂN CỬA SỔ SANG TRÌNH DUYỆT `frontend/index.html`)*
> *(Thao tác từng bước thật bình tĩnh và rõ ràng)*
> 1. **Giới thiệu màn hình (10 giây):** *"Để giúp bài toán trực quan hơn, nhóm đã chuyển toàn bộ logic Symbolic và thuật toán RK45 sang giao diện WebGL 3D chạy trực tiếp trên trình duyệt mà không cần mạng."*
> 2. **Nhấn nút `🚀 Phóng tên lửa` ở tốc độ `5×` (30 giây):** *"Xin mời Thầy Cô quan sát: khi tên lửa rời bệ phóng, mức nhiên liệu trong bình cắt dọc giảm dần theo $m(t) = m_0 - Rt$. Đồng thời ở hệ vector 3D bên cạnh, mũi tên trọng lực $mg$ màu đỏ thu ngắn dần trong khi lực đẩy $F_{\text{th}}$ màu cam giữ nguyên, khiến mũi tên gia tốc $a(t)$ màu xanh dài vọt ra! Khi vượt qua 100 km, nhiên liệu vừa cạn, ngọn lửa tắt, bầu trời chuyển sang không gian đầy sao và tên lửa tiếp tục bay quán tính đến đỉnh 572 km."*
> 3. **Kéo chuột xoay 3D & bấm tab `Sym vs RK45` (20 giây):** *"Bên phải là đồ thị đồng bộ; khi em bấm sang tab **Sym vs RK45**, bộ giải Dormand–Prince RK45 chạy trực tiếp và xác nhận sai số chỉ $\sim 5.5 \times 10^{-7}\text{ m}$."*
> 4. **Bấm preset `Không đủ lực đẩy` (20 giây):** *"Đặc biệt, nếu em chọn kịch bản $dm/dt = -15\text{ kg/s}$, lực đẩy $37.5\text{ kN}$ nhỏ hơn trọng lượng $49.05\text{ kN}$ ($T/W_0 = 0.76 \le 1$), chương trình lập tức cảnh báo vật lý và giữ tên lửa trên bệ phóng, khớp hoàn toàn với kiểm tra trong code Python."*
> *"Cuối cùng, em xin mời bạn **[Tên Người 5]** tổng kết bài báo cáo."*

---

### 👤 NGƯỜI 5 — KẾT LUẬN & ĐIỀU PHỐI Q&A (Slide 14 | ~1 phút)

#### **Slide 14 — Kết luận, Giới hạn & Cảm ơn** *(55 giây)*
> *"Kính thưa Thầy Cô, qua bài tập lớn này, nhóm đã đạt được 3 kết quả cốt lõi: thiết lập chặt chẽ phương trình động lực học hệ khối lượng biến thiên, xây dựng chương trình giải tích SymPy khớp với phương pháp số RK45 đến $10^{-7}\text{ m}$, và làm rõ vai trò thực tiễn của tổn thất trọng trường, quá tải $n$ và vận tốc phụt khí $v'$.*
> *Nhóm cũng nhìn nhận trung thực 3 giới hạn của mô hình lý tưởng: ở độ cao 572 km trọng trường $g(y)$ thực tế đã giảm gần 16%; lực cản khí động học $F_d \propto \rho v^2$ ở tầng thấp sẽ triệt tiêu một phần lợi ích khi đốt quá nhanh; và để đạt vận tốc vũ trụ cấp I ($7.9\text{ km/s}$), thực tế cần tên lửa nhiều tầng thay vì một tầng.*
> *Bài trình bày của nhóm [XX] đến đây là kết thúc. Nhóm xin chân thành cảm ơn Quý Thầy Cô và các bạn đã lắng nghe, và rất mong nhận được câu hỏi cùng góp ý từ Quý Thầy Cô ạ!"*

---

## PHẦN 2: BỘ 10 CÂU HỎI VẤN ĐÁP (Q&A) HAY GẶP NHẤT TẠI BÁCH KHOA

| STT | Câu hỏi Thầy/Cô hay hỏi | Trả lời ngắn gọn, trúng trọng tâm ghi điểm tối đa |
| :---: | :--- | :--- |
| **1** | **Tại sao không được áp dụng $F = \frac{d(mv)}{dt} = m\frac{dv}{dt} + v\frac{dm}{dt}$ cho tên lửa?** | Vì $\vec{F} = \frac{d\vec{P}}{dt}$ chỉ áp dụng cho hệ có **cùng một lượng vật chất không đổi**. Riêng thân tên lửa là hệ hở (khí phụt ra mang theo động lượng). Hơn nữa, $v\frac{dm}{dt}$ phụ thuộc vào vận tốc $v$ của hệ quy chiếu nên **vi phạm bất biến Galileo**. |
| **2** | **Dấu trừ trước $v'\frac{dm}{dt}$ có phải là lực cản hướng xuống không?** | **Không ạ.** Vì khối lượng tên lửa giảm nên $\frac{dm}{dt} < 0$, còn $v' > 0$. Do đó $-v'\frac{dm}{dt} = +R v' > 0$, chính là **lực đẩy phản lực hướng lên trên** cùng chiều trục $Oy$. |
| **3** | **Nếu $T/W_0 < 1$ thì tên lửa có bao giờ bay được không? Phương trình đề bài có dùng được lúc $t = 0$ không?** | Lúc $t = 0$, lực đẩy nhỏ hơn trọng lượng nên tên lửa **nằm yên trên bệ phóng** nhờ thêm phản lực $N$ của bệ đỡ — phương trình đề bài **chưa áp dụng được** vì thiếu $N$. Chỉ khi đốt bớt nhiên liệu xuống khối lượng tới hạn $m^* = \frac{Rv'}{g}$ (với điều kiện $m^* > m_{\text{dry}}$) thì tên lửa mới bắt đầu cất cánh! |
| **4** | **Tại sao lực đẩy $F_{\text{th}} = Rv'$ giữ không đổi mà gia tốc $a(t)$ tăng gần 9 lần?** | Vì $a(t) = \frac{F_{\text{th}}}{m(t)} - g$. Khi nhiên liệu cháy từ $5000\text{ kg}$ xuống $1000\text{ kg}$ (giảm 5 lần), số hạng $\frac{F_{\text{th}}}{m}$ tăng 5 lần từ $20$ lên $100\text{ m/s}^2$; trừ đi $g = 9.81$ thì gia tốc tăng từ $10.19$ lên $90.19\text{ m/s}^2$ (gần 9 lần). |
| **5** | **Hệ số quá tải $n = 10.19g$ khác gì với gia tốc $a = 9.19g$?** | $a$ là gia tốc so với mặt đất. Còn người hoặc cảm biến bên trong chịu phản lực nâng bằng $F_{\text{th}} = m(a + g)$, nên cảm giác quá tải là $n = \frac{F_{\text{th}}}{mg} = \frac{a + g}{g} = 9.19 + 1 = 10.19g$ (ngay cả khi đứng yên $a = 0$, ta vẫn cảm nhận $1g$). |
| **6** | **Tại sao trong code `SymPy` phải đổi biến sang $s = m_0 - R\tau$?** | Nếu gọi `sp.integrate` trực tiếp theo $t$, SymPy không tự biết $m_0 - Rt > 0$ nên thường xuất $\ln(Rt - m_0) + i\pi$ (ra **số phức** khi tính bằng NumPy!). Đặt biến dương $s = m_0 - R\tau > 0$ ($d\tau = -ds/R$) đảm bảo kết quả luôn nằm trên nhánh logarit thực. |
| **7** | **Lệnh `sp.lambdify` và `solve_ivp(..., method="RK45")` trong code làm gì?** | `sp.lambdify` biên dịch biểu thức ký hiệu thành hàm số chạy trực tiếp trên mảng NumPy (nhanh hơn `.subs()` hàng nghìn lần). Còn `RK45` là phương pháp Runge–Kutta Dormand–Prince bậc 5(4) bước thích nghi, giải hệ ODE bậc 1 `[y, v]' = [v, a(t)]` để kiểm chứng chéo nghiệm Symbolic. |
| **8** | **Tại sao tăng tốc độ đốt $R$ lại tăng độ cao cực đại $y_{\text{apogee}}$ dù lượng nhiên liệu không đổi?** | Vì độ tăng vận tốc lý tưởng $v'\ln(m_0/m_{\text{dry}})$ không đổi, nhưng đốt nhanh rút ngắn $t_{\text{burn}}$ nên **giảm mạnh tổn thất trọng trường** $-g t_{\text{burn}}$. Tuy nhiên thực tế không thể tăng $R$ quá lớn vì quá tải $n$ tăng vọt và lực cản không khí $\propto \rho v^2$ ở tầng thấp rất lớn. |
| **9** | **So giữa tăng $R$ và tăng $v'$, thông số nào hiệu quả hơn?** | **Tăng $v'$ hiệu quả hơn nhiều**, vì $v'$ nhân trực tiếp với $\ln(m_0/m_{\text{dry}})$ mà không làm thay đổi thời gian cháy hay đẩy quá tải lên đột biến như tăng $R$. Trong kỹ thuật vũ trụ, $I_{\text{sp}} = v'/g$ (xung riêng) là chỉ số vàng đánh giá hiệu suất động cơ. |
| **10** | **Con số độ cao đỉnh $572\text{ km}$ có thực tế không? Nếu thêm lực cản không khí thì giải bằng cách nào?** | $572\text{ km}$ chỉ là ước lượng trong mô hình lý tưởng vì đã bỏ qua lực cản khí quyển (làm giảm mạnh độ cao) và giữ $g$ không đổi (thực tế ở $572\text{ km}$, $g$ giảm ~16%). Khi thêm lực cản phi tuyến $F_d = \frac{1}{2}\rho(y) C_d A v^2$ và $g(y)$, phương trình **không còn nghiệm giải tích sơ cấp**, lúc đó bắt buộc dùng phương pháp tính như **SciPy RK45**! |

---

## CHECKLIST 3 PHÚT TRƯỚC KHI LÊN THUYẾT TRÌNH
1. Điền đầy đủ **Họ tên GVHD, Lớp, Nhóm, Tên & MSSV thành viên** vào Slide 1 và Slide 2 trong `Slide_BTL_VatLy1_Bai4_TenLua.pptx` (và trong `chapters/cover.tex`, `chapters/assignment.tex`).
2. Mở sẵn `Slide_BTL_VatLy1_Bai4_TenLua.pptx` chế độ trình chiếu (F5) và mở sẵn `frontend/index.html` trên tab trình duyệt toàn màn hình (F11) để `Alt + Tab` sang demo mượt trong 1 giây.
3. Mở sẵn VS Code hoặc terminal tại thư mục dự án đề phòng Thầy Cô yêu cầu xem hoặc chạy thử `scripts/rocket_simulation.py`.
