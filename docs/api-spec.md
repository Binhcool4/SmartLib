# Danh sách Endpoint REST API (F01 – F14)

Base URL: `/api` (Production demo qua Nginx proxy: `http://221.121.2.161:3000/api`)

## Quy tắc phân quyền RBAC (3 vai trò tách biệt)
- **`READER` (Độc giả):** Đăng ký công khai, tra cứu/tìm kiếm, tự mượn sách, xem `GET /api/loans/my`, đặt trước, đánh giá, gia hạn, dùng tính năng AI.
- **`LIBRARIAN` (Thủ thư):** Quản lý danh mục, đầu sách, mượn/trả (lập phiếu **hộ Độc giả**), tiền phạt, kiểm duyệt đánh giá, xem thống kê. **Không** có quyền truy cập `/api/admin/users/**` và **không** được tự mượn sách (`403 STAFF_CANNOT_BORROW`).
- **`ADMIN` (Quản trị viên):** Toàn bộ quyền của `LIBRARIAN` **cộng thêm** toàn quyền quản lý người dùng `/api/admin/users/**` (tạo tài khoản Thủ thư, lọc, khóa/mở khóa). **Không** được tự mượn sách (`403 STAFF_CANNOT_BORROW`).

## Identity (F01)
- `POST /api/auth/register` — Đăng ký tài khoản độc giả (Public → gán `READER`)
- `POST /api/auth/login` — Đăng nhập, trả về JWT (Public)
- `GET /api/users/me` — Lấy thông tin hồ sơ cá nhân (Đã đăng nhập)
- `PUT /api/users/me` — Cập nhật họ tên / đổi mật khẩu cá nhân (Đã đăng nhập)
- `GET /api/admin/users` — Quản lý danh sách người dùng (`ADMIN` only)
- `POST /api/admin/users` — Tạo tài khoản Thủ thư mới, gán vai trò `LIBRARIAN` (`ADMIN` only)
- `PATCH /api/admin/users/{id}/status` — Khóa / mở khóa tài khoản (`ADMIN` only)

## Catalog (F02, F08)
- `GET /api/categories` — Danh sách danh mục (Public)
- `GET /api/books` — Danh sách / lọc sách (Public)
- `GET /api/books/{id}` — Chi tiết sách (Public)
- `POST /api/admin/categories`, `PUT /api/admin/categories/{id}`, `DELETE /api/admin/categories/{id}` — CRUD danh mục (`LIBRARIAN`, `ADMIN`)
- `POST /api/admin/books` — Thêm sách mới + upload ảnh bìa MinIO (`LIBRARIAN`, `ADMIN`)
- `PUT /api/admin/books/{id}` — Cập nhật sách (`LIBRARIAN`, `ADMIN`)
- `DELETE /api/admin/books/{id}` — Ẩn/xóa mềm sách (`LIBRARIAN`, `ADMIN`)
- `GET /api/books/{id}/reviews` — Danh sách đánh giá (Public)
- `POST /api/books/{id}/reviews` — Gửi đánh giá 1–5 sao (`READER`)
- `GET /api/admin/reviews`, `PATCH /api/admin/reviews/{id}/visibility` — Kiểm duyệt đánh giá (`LIBRARIAN`, `ADMIN`)

## Circulation (F03, F09, F10, F14)
- `POST /api/loans` — Mượn sách (`READER` tự mượn; `LIBRARIAN`/`ADMIN` bắt buộc truyền `userId` của một `READER`, nếu không trả `403 STAFF_CANNOT_BORROW`; nếu đối tượng không phải `READER` trả `422 TARGET_MUST_BE_READER`)
- `POST /api/loans/{id}/return` — Trả sách & tính phạt quá hạn nếu có (`LIBRARIAN`, `ADMIN`)
- `POST /api/loans/{id}/renew` — Tự gia hạn phiếu mượn (`READER` chủ phiếu / `LIBRARIAN` / `ADMIN`)
- `GET /api/loans/my` — Danh sách phiếu mượn cá nhân (`READER` only)
- `GET /api/admin/loans` — Danh sách & lọc toàn bộ phiếu mượn (`LIBRARIAN`, `ADMIN`)
- `GET /api/admin/loans/readers` — Danh sách Độc giả đang hoạt động để lập phiếu tại quầy (`LIBRARIAN`, `ADMIN`)
- `POST /api/admin/loans/{id}/return` — Xác nhận trả sách tại quầy (`LIBRARIAN`, `ADMIN`)
- `POST /api/reservations` — Đặt trước sách (hàng đợi FIFO, `READER` only)
- `GET /api/reservations/my` — Danh sách đặt trước của tôi (`READER` only)
- `GET /api/admin/fines`, `POST /api/admin/fines/{id}/pay` — Quản lý & thu tiền phạt (`LIBRARIAN`, `ADMIN`)

## AI (F04, F05, F06, F11, F12, F13)
- `GET /api/ai/search?q=...` — Semantic / Hybrid Search (Public)
- `GET /api/ai/books/{id}/summary` — Tóm tắt sách (có cache, Public)
- `GET /api/ai/recommendations` — Gợi ý sách cá nhân hóa (Public / `READER`)
- `POST /api/ai/chat` — RAG Chatbot hỏi đáp thư viện (Đã đăng nhập / Public)
- `POST /api/ai/books/auto-tag` — Tự động gắn thẻ/danh mục (`LIBRARIAN`, `ADMIN`)

## Analytics (F07)
- `GET /api/admin/analytics/overview` — Thống kê lượt mượn/trả (`LIBRARIAN`, `ADMIN`)
- `GET /api/admin/analytics/overdue` — Danh sách phiếu sắp/quá hạn (`LIBRARIAN`, `ADMIN`)
