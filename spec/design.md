# Design — Tính năng điểm nhấn: Chuỗi ngày học (Study Streak)

## 1. Kiến trúc tổng thể
- **Tài khoản đăng nhập Google (Online)**: React Frontend gọi `/api/streak` (GET) và `/api/streak/record` (POST) kèm Bearer ID Token → Express (`server.ts`) xác thực qua `firebase-admin` (`src/middleware/auth.ts`) → Drizzle ORM (`src/db/streak.ts`) đọc/ghi PostgreSQL (Cloud SQL).
- **Tài khoản Email/Mật khẩu & Demo (Offline/Local)**: Dùng cùng bộ hàm thuần trong `src/utils/streak.ts` và lưu tách biệt theo từng `userId` tại khóa `ts_streak_${userId}` trong `localStorage`.

## 2. Thiết kế cơ sở dữ liệu (PostgreSQL / Drizzle)
Định nghĩa trong `src/db/schema.ts`:
1. **`users`**:
   - `id` (`uuid`, PK, default random)
   - `uid` (`text`, UNIQUE, NOT NULL) — liên kết Firebase Auth UID
   - `email` (`text`, NOT NULL)
   - `created_at` (`timestamptz`, default now)
2. **`study_days`**:
   - `id` (`uuid`, PK)
   - `user_id` (`uuid`, FK → `users.id`, CASCADE)
   - `study_date` (`date`, NOT NULL) — ngày học theo múi giờ Việt Nam
   - `created_at` (`timestamptz`, default now)
   - Ràng buộc duy nhất: `UNIQUE (user_id, study_date)` để chặn ghi trùng ngày học.
3. **`study_stats`**:
   - `user_id` (`uuid`, PK, FK → `users.id`, CASCADE)
   - `current_streak` (`integer`, default 0)
   - `longest_streak` (`integer`, default 0)
   - `updated_at` (`timestamptz`, default now)
4. **`user_badges`**:
   - `id` (`uuid`, PK)
   - `user_id` (`uuid`, FK → `users.id`, CASCADE)
   - `milestone_days` (`integer`, NOT NULL) — các mốc `3, 7, 14, 30`
   - `unlocked_at` (`timestamptz`, default now)
   - Ràng buộc duy nhất: `UNIQUE (user_id, milestone_days)`.

## 3. Logic tính chuỗi (`src/utils/streak.ts`)
- `getVietnamDateStr(date)`: dùng `Intl.DateTimeFormat` với `timeZone: 'Asia/Ho_Chi_Minh'` để lấy `YYYY-MM-DD` chính xác.
- `addDaysToDateStr(dateStr, deltaDays)`: cộng/trừ ngày theo lịch UTC, tránh lỗi lệch múi giờ.
- `normalizeStudyDates(dates)`: lọc hợp lệ, loại trùng và sắp xếp tăng dần.
- `calculateCurrentStreak(dates, todayVn)`: kiểm tra ngày gần nhất là hôm nay hoặc hôm qua rồi đếm ngược các ngày liên tiếp.
- `calculateLongestStreak(dates, previousLongest)`: tìm đoạn ngày liên tiếp dài nhất và giữ nguyên kỷ lục cũ nếu cao hơn.
- `getNewMilestones(currentStreak, unlockedMilestones)`: trả về các mốc huy hiệu vừa đạt để chèn mới và bật toast chúc mừng.

## 4. Thiết kế giao diện
- **Trang Kế hoạch (`src/components/PlannerView.tsx`)**: Thêm thanh tóm tắt **Chuỗi ngày học** gọn ở đầu trang (số ngày, trạng thái hôm nay, chuỗi dài nhất, bấm vào để sang trang **Tiến độ**).
- **Trang Tiến độ (`src/components/ProgressView.tsx`)**:
  - Lưới **3×2** đồng bộ gồm: `Tổng bài tập`, `Hoàn thành đúng hạn`, `Trễ hạn`, `Chuỗi ngày học`, `Chuỗi dài nhất`, và ô thứ 6 là biểu đồ tròn **Tỷ lệ hoàn thành** (Liquid Glass, hình tròn `aspect-square`).
  - Loại bỏ thẻ `Streak (ngày)` cũ bị trùng.
  - Phía dưới là thanh trạng thái mục tiêu hôm nay, khu vực **4 Huy hiệu chuỗi ngày học**, và **Lịch sử học tập** theo tháng (`src/components/StudyStreakSection.tsx`).
- **Xử lý trạng thái UI**: Loading skeleton, banner lỗi + nút **Thử lại**, trạng thái `0 ngày`, trạng thái *Đã hoàn thành mục tiêu hôm nay* và *Chưa ghi nhận hoạt động hôm nay*.

## 5. API Endpoints (`server.ts`)
| Method | Route | Bảo vệ | Chức năng |
| --- | --- | --- | --- |
| `GET` | `/api/streak` | `requireAuth` | Lấy ngày học, chuỗi hiện tại/dài nhất và huy hiệu đã mở khóa |
| `POST` | `/api/streak/record` | `requireAuth` | Ghi nhận ngày học hôm nay (không trùng), cập nhật stats và mở khóa huy hiệu mới |
