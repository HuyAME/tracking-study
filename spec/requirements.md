# Requirements — Tính năng điểm nhấn: Chuỗi ngày học (Study Streak)

## 1. Mục tiêu
Giúp học sinh duy trì thói quen học tập đều đặn mỗi ngày bằng cách tự động ghi nhận ngày học khi hoàn thành bài tập hoặc phiên Pomodoro, tính chuỗi ngày liên tiếp, trao huy hiệu động lực và lưu lịch sử học tập rõ ràng theo từng tài khoản.

## 2. Yêu cầu chức năng (Functional Requirements)
1. **Ghi nhận ngày học tự động (FR-01)**:
   - Khi người dùng hoàn thành 1 bài tập (chuyển sang cột *Hoàn thành*) hoặc hoàn tất 1 phiên tập trung Pomodoro (25 phút), hệ thống ghi nhận ngày hôm đó theo múi giờ Việt Nam (`Asia/Ho_Chi_Minh`, định dạng `YYYY-MM-DD`).
   - Không tạo nút "điểm danh" riêng biệt để tránh thao tác thừa và gian lận.
   - Mỗi tài khoản chỉ ghi nhận **tối đa 1 bản ghi mỗi ngày** (hoàn thành nhiều bài trong ngày vẫn chỉ tính là 1 ngày).
2. **Tính chuỗi ngày liên tiếp (FR-02)**:
   - Nếu ngày học gần nhất là **hôm nay** hoặc **hôm qua**, tính số ngày liên tiếp lùi về trước làm `currentStreak`.
   - Nếu bỏ lỡ trọn 1 ngày không học, `currentStreak` về `0` cho tới khi người dùng học lại (bắt đầu từ `1`).
   - `longestStreak` luôn lưu giá trị cao nhất từng đạt được, không bị giảm khi đứt chuỗi.
3. **Hệ thống huy hiệu thành tích (FR-03)**:
   - Mốc **3 ngày**: *Khởi đầu chăm chỉ*
   - Mốc **7 ngày**: *Kiên trì một tuần*
   - Mốc **14 ngày**: *Nỗ lực bền bỉ*
   - Mốc **30 ngày**: *Bậc thầy kỷ luật*
   - Huy hiệu đã mở khóa hiển thị màu nổi bật; chưa mở khóa hiển thị màu nhạt kèm biểu tượng ổ khóa.
   - Khi đạt mốc mới, hiển thị thông báo chúc mừng (toast).
4. **Lịch sử học tập (FR-04)**:
   - Hiển thị lịch tháng có thể chuyển tháng trước/sau.
   - Đánh dấu nổi bật những ngày đã học (xanh lá) và viền đánh dấu ngày hôm nay (tím indigo).
   - Hiển thị số ngày đã học trong tháng và ngày học gần nhất.
5. **Giao diện đồng bộ & Tách biệt tài khoản (FR-05)**:
   - Hiển thị thẻ tóm tắt **Chuỗi ngày học** ngay trên trang chính (**Kế hoạch**).
   - Hiển thị đồng bộ **Chuỗi ngày học** và **Chuỗi dài nhất** theo đúng format thẻ KPI 3×2 trên trang **Tiến độ** (không lặp thẻ *Streak (ngày)* cũ).
   - Hỗ trợ trạng thái đang tải (loading skeleton) và thông báo lỗi kèm nút **Thử lại**.
   - Hai tài khoản khác nhau không xem hoặc ghi đè dữ liệu chuỗi của nhau.

## 3. Yêu cầu phi chức năng (Non-Functional Requirements)
- **Bảo mật**: Route API (`/api/streak`, `/api/streak/record`) xác thực Firebase ID Token (`Authorization: Bearer <token>`) trước khi truy vấn database; không lộ khóa bí mật hay chi tiết lỗi SQL ra giao diện.
- **Khả năng tương thích**: Hoạt động mượt trên cả Light Mode và Dark Mode, song ngữ VI/EN, responsive từ điện thoại đến máy tính.
- **Hiệu năng & Tin cậy**: Toàn bộ logic tính chuỗi tách riêng thành hàm thuần (`src/utils/streak.ts`) dễ kiểm thử và tái sử dụng cả ở client lẫn server.
