# Tracking Study — Web Học Tập Lớp 11

Ứng dụng web hỗ trợ học sinh THPT (trọng tâm lớp 11, mở rộng tài liệu lớp 10/11/12) quản lý kế hoạch học tập, theo dõi thời gian làm bài, duy trì thói quen học liên tục (**Chuỗi ngày học / Study Streak**), chia sẻ tài liệu và trao đổi học tập theo từng môn.

## 1. Website dành cho ai?
- Học sinh lớp 10, 11, 12 muốn sắp xếp bài tập và hạn nộp rõ ràng, bớt áp lực mùa thi.
- Lớp học / nhóm bạn cần một nơi chung để chia sẻ đề thi, đề cương, mẹo giải nhanh theo từng môn học.

## 2. Cách sử dụng nhanh
1. **Đăng nhập**:
   - Nhấn nút **Vào nhanh tài khoản Demo** ở màn hình đăng nhập để trải nghiệm ngay (không cần nhập mật khẩu thật).
   - Hoặc tự **Đăng ký tài khoản mới**, hoặc **Đăng nhập bằng Google** để đồng bộ **Chuỗi ngày học** trực tuyến.
2. **Kế hoạch học tập**:
   - Chuyển linh hoạt giữa 3 chế độ: **Kanban** (kéo thả bài tập, có đồng hồ đếm thời gian làm và nút **Dừng / Tiếp tục** ở cột *Đang làm*, chốt tổng thời gian ở cột *Hoàn thành*), **Lịch** (rê chuột vào từng ô ngày để xem nhanh nội dung bài tập hoặc *Không có bài tập*, nhấn để thêm bài mới), và **Danh sách**.
3. **Thư viện tài liệu**:
   - Lọc 32+ bộ đề/tài liệu lớp 10, 11, 12 theo khối và môn học (mỗi môn có màu icon riêng: Toán xanh dương, Văn hồng đỏ, Anh tím, Lý cam vàng, Hóa xanh ngọc, Sinh xanh lá).
   - Có thể tải lên tài liệu mới, xem trước nội dung và tải về máy.
4. **Cộng đồng**:
   - Đăng bài chia sẻ kiến thức/mẹo học tập, lọc theo môn học hoặc bài đã lưu, nhấn thích, lưu bài và bình luận.
5. **Tiến độ & Pomodoro**:
   - Theo dõi 6 chỉ số tổng quan (**Tổng bài tập**, **Hoàn thành đúng hạn**, **Trễ hạn**, **Chuỗi ngày học**, **Chuỗi dài nhất**, và biểu đồ tròn **Tỷ lệ hoàn thành** phong cách Liquid Glass).
   - Xem **Huy hiệu chuỗi ngày học** (mốc 3 / 7 / 14 / 30 ngày), **Lịch sử học tập** theo tháng, biểu đồ cột có hiệu ứng tăng/giảm khi hoàn thành bài và dùng **Focus Timer (Pomodoro 25/5)**.
6. **Hồ sơ cá nhân**:
   - Chỉ hiển thị bài viết của mình/đã lưu (kèm lọc **Tất cả / Của tôi / Đã lưu**) và tài liệu đã tải về (có nút **Mở** xem ngay tại Hồ sơ).
   - Hỗ trợ đổi tên, đổi ảnh đại diện, bật/tắt **Dark Mode**, chuyển ngôn ngữ **VI/EN**, xuất sao lưu **JSON** và đặt lại dữ liệu mẫu.

## 3. Tính năng điểm nhấn
**Chuỗi ngày học (Study Streak)** tích hợp trực tiếp vào các thao tác học tập có sẵn (hoàn thành bài tập hoặc hoàn thành 1 phiên Pomodoro), tự động ghi nhận theo múi giờ Việt Nam (`Asia/Ho_Chi_Minh`) không ghi trùng, tính chuỗi hiện tại/dài nhất, mở khóa 4 huy hiệu thành tích (3 / 7 / 14 / 30 ngày) và hiển thị lịch sử học tập theo tháng.

Chi tiết đặc tả nằm tại thư mục [`/spec`](./spec):
- [`spec/requirements.md`](./spec/requirements.md)
- [`spec/design.md`](./spec/design.md)
- [`spec/tasks.md`](./spec/tasks.md)

## 4. Công nghệ sử dụng
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Backend**: Node.js, Express (`server.ts`, `tsx`), Firebase Admin SDK (xác thực ID Token)
- **Database**: Cloud SQL (PostgreSQL) + Drizzle ORM (`users`, `study_days`, `study_stats`, `user_badges`) cho tài khoản Google; `localStorage` cho dữ liệu học tập cục bộ & tài khoản Demo/Email
- **Xác thực**: Firebase Auth (Google Sign-In) + đăng nhập Email/Mật khẩu & Demo hiện có

## 5. Cài đặt & chạy cục bộ
```bash
npm install
npm run dev      # Chạy cả Express API và Vite trên cổng 3000
npm run build    # Build bản production vào thư mục dist/
npm run lint     # Kiểm tra kiểu TypeScript (tsc --noEmit)
```

## 6. Danh sách thành viên nhóm
| STT | Họ và tên | Vai trò / Phụ trách chính |
| --- | --- | --- |
| 1 | Nguyễn Hoàng Huy | **Nhóm trưởng**: Thiết kế tổng thể, quản lý tiến độ & xuất bản app; viết đặc tả `requirements.md`, `design.md`; trang **Kế hoạch học tập** (Kanban kéo thả, đồng hồ đếm thời gian làm + nút *Dừng / Tiếp tục*, chế độ *Danh sách*, thêm/sửa/xóa/tìm kiếm bài tập & thông báo hạn nộp); UI huy hiệu, lịch sử học tập theo tháng & thanh tóm tắt ở trang Kế hoạch; rà soát giao diện chung, kiểm thử, `README.md` và tổng hợp báo cáo |
| 2 | Lý Hồng Như | Backend **Chuỗi ngày học (Study Streak)**, thiết kế schema PostgreSQL trên Cloud SQL (`users`, `study_days`, `study_stats`, `user_badges`), hàm thuần tính chuỗi theo múi giờ Việt Nam, xác thực Google (Firebase ID Token) & giữ nguyên đăng nhập Email/Demo, gắn tự động ghi nhận chuỗi ngày học |
| 3 | Nguyễn Đình Quân | Trang **Thư viện tài liệu** (32 tài liệu lớp 10/11/12, phân màu icon theo môn), **Cộng đồng** (bài viết 6 môn, bình luận/lưu/thích) & **Hồ sơ cá nhân**; một phần trang **Tiến độ & Pomodoro** (đồng hồ đếm ngược) và chế độ **Sáng/Tối (Light/Dark Mode)** cho web |
| 4 | Lê Minh Hiển | Trang **Tiến độ & Pomodoro** (biểu đồ cột animation, biểu đồ tròn Liquid Glass, KPI 3×2); ở **Kế hoạch học tập** chốt tổng thời gian ở *Hoàn thành* và chế độ *Lịch* có khung xem trước bài tập khi rê chuột |
