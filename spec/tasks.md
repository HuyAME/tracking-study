# Tasks — Triển khai tính năng Chuỗi ngày học (Study Streak)

| Mã | Công việc | Tệp liên quan | Người phụ trách | Trạng thái |
| --- | --- | --- | --- | --- |
| T1 | Viết đặc tả yêu cầu, luồng hoạt động và ràng buộc dữ liệu (`requirements.md`, `design.md`) | `spec/requirements.md`, `spec/design.md` | Nguyễn Hoàng Huy | Hoàn thành |
| T2 | Thiết kế và đẩy schema PostgreSQL (`users`, `study_days`, `study_stats`, `user_badges`) bằng Drizzle | `src/db/schema.ts`, `src/db/index.ts`, `src/db/drizzle.config.ts` | Lý Hồng Như | Hoàn thành |
| T3 | Tách hàm thuần tính toán chuỗi ngày học theo múi giờ Việt Nam và mốc huy hiệu 3/7/14/30 | `src/utils/streak.ts` | Lý Hồng Như | Hoàn thành |
| T4 | Xây dựng backend Chuỗi ngày học, xác thực Firebase ID Token và 2 API `/api/streak`, `/api/streak/record` | `src/lib/firebase.ts`, `src/lib/firebase-admin.ts`, `src/middleware/auth.ts`, `src/db/streak.ts`, `server.ts` | Lý Hồng Như | Hoàn thành |
| T5 | Giữ nguyên đăng nhập Email/Demo cũ và bổ sung nút Đăng nhập bằng Google | `src/components/AuthScreen.tsx`, `src/App.tsx` | Lý Hồng Như | Hoàn thành |
| T6 | Gắn tự động ghi nhận ngày học vào thao tác hoàn thành bài tập & hoàn thành Pomodoro | `src/App.tsx` | Lý Hồng Như | Hoàn thành |
| T7 | Trang Kế hoạch học tập: Kanban kéo thả, đồng hồ đếm thời gian làm + nút *Dừng / Tiếp tục*, chế độ *Danh sách*, thêm/sửa/xóa/tìm kiếm bài tập & thông báo hạn nộp | `src/components/PlannerView.tsx`, `src/components/Modals.tsx`, `src/components/TopBar.tsx`, `src/App.tsx` | Nguyễn Hoàng Huy | Hoàn thành |
| T8 | Ở Kế hoạch học tập: chốt tổng thời gian làm bài ở cột *Hoàn thành* và xây dựng chế độ *Lịch* có khung xem trước bài tập khi rê chuột | `src/components/PlannerView.tsx` | Lê Minh Hiển | Hoàn thành |
| T9 | Xây dựng thanh tóm tắt Chuỗi ngày học ở trang Kế hoạch, UI huy hiệu, lịch sử học tập theo tháng & trạng thái loading/lỗi | `src/components/StudyStreakSection.tsx`, `src/components/PlannerView.tsx` | Nguyễn Hoàng Huy | Hoàn thành |
| T10 | Trang Tiến độ & Pomodoro: đồng bộ layout KPI 3×2, biểu đồ cột animation và biểu đồ tròn Liquid Glass *Tỷ lệ hoàn thành* | `src/components/ProgressView.tsx` | Lê Minh Hiển | Hoàn thành |
| T11 | Trang Tiến độ & Pomodoro: xây dựng đồng hồ đếm ngược Pomodoro (Focus Timer) | `src/components/ProgressView.tsx` | Nguyễn Đình Quân | Hoàn thành |
| T12 | Trang Thư viện tài liệu (32 tài liệu lớp 10/11/12, phân màu icon theo môn), Cộng đồng (bài viết 6 môn, bình luận/lưu/thích) & Hồ sơ cá nhân | `src/components/LibraryView.tsx`, `src/components/CommunityView.tsx`, `src/components/ProfileView.tsx` | Nguyễn Đình Quân | Hoàn thành |
| T13 | Hoàn thiện và đồng bộ chế độ **Sáng/Tối (Light/Dark Mode)** trên toàn bộ giao diện | `src/index.css`, `src/components/Sidebar.tsx`, `src/components/ProfileView.tsx` | Nguyễn Đình Quân | Hoàn thành |
| T14 | Thiết kế tổng thể, quản lý tiến độ, rà soát giao diện chung, kiểm thử, viết `README.md`, tổng hợp báo cáo nhóm và xuất bản/nộp link mã nguồn | `README.md`, file báo cáo `Lớp_Nhóm` | Nguyễn Hoàng Huy | Đang hoàn thiện |
