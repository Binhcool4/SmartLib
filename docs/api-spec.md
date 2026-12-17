# Danh sách Endpoint REST API (F01 – F14)

Base URL: `/api`

## Identity (F01)
- `POST /api/auth/register` — Đăng ký tài khoản độc giả
- `POST /api/auth/login` — Đăng nhập, trả về JWT
- `GET /api/users/me` — Lấy thông tin hồ sơ cá nhân
- `GET /api/admin/users` — Quản lý danh sách người dùng (Admin)

## Catalog (F02, F08)
- `GET /api/categories` — Danh sách danh mục
- `GET /api/books` — Danh sách / lọc sách
- `GET /api/books/{id}` — Chi tiết sách
- `POST /api/admin/books` — Thêm sách mới + upload ảnh bìa MinIO
- `PUT /api/admin/books/{id}` — Cập nhật sách
- `DELETE /api/admin/books/{id}` — Xóa sách
- `GET /api/books/{id}/reviews` — Danh sách đánh giá
- `POST /api/books/{id}/reviews` — Gửi đánh giá (1–5 sao)

## Circulation (F03, F09, F10, F14)
- `POST /api/loans` — Mượn sách (kiểm tra tồn kho)
- `POST /api/loans/{id}/return` — Trả sách & tính phạt quá hạn nếu có
- `POST /api/loans/{id}/renew` — Tự gia hạn phiếu mượn
- `GET /api/loans/my` — Danh sách phiếu mượn của tôi
- `POST /api/reservations` — Đặt trước sách (hàng đợi FIFO)
- `GET /api/reservations/my` — Danh sách đặt trước của tôi
- `GET /api/admin/fines` — Quản lý tiền phạt (Admin)

## AI (F04, F05, F06, F11, F12, F13)
- `GET /api/ai/search?q=...` — Semantic / Hybrid Search
- `GET /api/ai/books/{id}/summary` — Tóm tắt sách (có cache)
- `GET /api/ai/recommendations` — Gợi ý sách cá nhân hóa
- `POST /api/ai/chat` — RAG Chatbot hỏi đáp thư viện
- `POST /api/ai/books/{id}/auto-tag` — Tự động gắn thẻ/danh mục

## Analytics (F07)
- `GET /api/admin/analytics/overview` — Thống kê lượt mượn/trả
- `GET /api/admin/analytics/overdue` — Danh sách phiếu sắp/quá hạn
