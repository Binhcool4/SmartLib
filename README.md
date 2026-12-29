# Smart Library

Hệ thống quản lý thư viện sách thông minh (**Smart Library**) được xây dựng theo kiến trúc **Modular Monolith** (Backend Spring Boot 4.2 + Java 21 + Gradle, Frontend React 18 + Vite 5 + Tailwind CSS), tích hợp lưu trữ ảnh bìa MinIO và các tính năng AI (Hybrid Search, Tóm tắt sách có cache, Gợi ý sách, RAG Chatbot, Auto-Tagging).

## Địa chỉ truy cập (Production Demo)
- **Ứng dụng Web (Frontend + Nginx Reverse Proxy):** http://221.121.2.161:3000
- **API Endpoint (qua Proxy):** http://221.121.2.161:3000/api
- **Ảnh bìa MinIO (qua Proxy):** http://221.121.2.161:3000/storage
- **MinIO Console:** http://221.121.2.161:9001 *(khi mở cổng trên firewall)*
- **GitHub Repository:** https://github.com/Binhcool4/SmartLib

## Phân quyền hệ thống (3 vai trò độc lập)

| Vai trò | Mã (`role`) | Quyền hạn chính | Mượn sách cá nhân |
| --- | :---: | --- | :---: |
| **Độc giả** | `READER` | Khám phá/tìm kiếm sách, tự đặt mượn (`POST /api/loans`), xem `Phiếu mượn của tôi` (`/my-loans`), đặt trước, đánh giá, gia hạn, dùng AI tìm kiếm/tóm tắt/chatbot. | **Có** |
| **Thủ thư** | `LIBRARIAN` | Quản lý danh mục & đầu sách (`/admin/books`), lập phiếu mượn **hộ Độc giả** & xác nhận trả sách (`/admin/loans`), quản lý tiền phạt (`/admin/fines`), kiểm duyệt đánh giá (`/admin/reviews`), xem thống kê (`/admin`). **Không** quản lý tài khoản người dùng. | **Không** |
| **Quản trị viên** | `ADMIN` | Toàn bộ quyền nghiệp vụ của Thủ thư **và** quản lý tài khoản hệ thống (`/admin/users`: tạo tài khoản Thủ thư `POST /api/admin/users`, lọc, khóa/mở khóa tài khoản). | **Không** |

### Tài khoản thử nghiệm mặc định (`DataInitializer`)
| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Độc giả (`READER`) | `reader@smartlib.local` | `Reader@123` |
| Thủ thư (`LIBRARIAN`) | `librarian@smartlib.local` | `Librarian@123` |
| Quản trị viên (`ADMIN`) | `admin@smartlib.local` | `Admin@123` |

## Cấu trúc dự án
- `backend/`: Spring Boot 4.2, Java 21, Gradle 9.9, Spring Security, JWT, Spring Data JPA, MySQL, MinIO SDK, Flyway.
- `frontend/`: React 18 + Vite 5, Tailwind CSS 3.4, Axios, React Router v6.
- `deployments/`: `docker-compose.yml` chạy đồng bộ MySQL, MinIO, Backend và Frontend (Nginx reverse proxy `/api/` và `/storage/`).
- `docs/`: Tài liệu kiến trúc (`ARCHITECTURE.md`), kế hoạch công việc theo ngày (`DAILY_WORK_PLAN.md`), sơ đồ ERD (`erd.md`) và đặc tả API (`api-spec.md`).
- Tài liệu quản lý & đặc tả gốc: `SRS_He_thong_quan_ly_thu_vien_thong_minh_v1_2.docx` (`SRS-SLMS-v1.2`) và `Ke_hoach_du_an_thu_vien_thong_minh_theo_SRS_v1_2.xlsx`.
- `scripts/`: Script dữ liệu mẫu (`seed_data.sql`), triển khai VPS (`deploy.sh`) và sao lưu CSDL (`backup-db.sh`).

## Hướng dẫn cài đặt & chạy

### 1. Chuẩn bị biến môi trường
```bash
cp .env.example .env
```

### 2. Chạy bằng Docker Compose
```bash
docker compose -f deployments/docker-compose.yml up -d --build
```
- Frontend: `http://localhost:3000`
- Backend API (qua Proxy): `http://localhost:3000/api` (hoặc trực tiếp `http://localhost:8080`)
- MinIO Console: `http://localhost:9001`

### 3. Chạy Local (Phát triển)
**Backend:**
```bash
cd backend
./gradlew bootRun
```
*(Trên Windows PowerShell dùng `.\gradlew.bat bootRun`.)*

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
