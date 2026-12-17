# Smart Library

Hệ thống quản lý thư viện sách thông minh (**Smart Library**) được xây dựng theo kiến trúc **Modular Monolith** (Backend Spring Boot 3.x + Frontend React Vite), tích hợp lưu trữ ảnh bìa MinIO và các tính năng AI (Hybrid Search, Tóm tắt sách có cache, Gợi ý sách, RAG Chatbot, Auto-Tagging).

## Cấu trúc dự án
- `backend/`: Spring Boot 3.x, Spring Security, JWT, Spring Data JPA, MySQL, MinIO SDK, Flyway.
- `frontend/`: React + Vite, Axios, React Router.
- `deployments/`: `docker-compose.yml` chạy đồng bộ MySQL, MinIO, Backend và Frontend.
- `docs/`: Tài liệu kiến trúc (`architecture.md`), sơ đồ ERD (`erd.md`), và đặc tả API (`api-spec.md`).
- `scripts/`: Script dữ liệu mẫu (`seed_data.sql`).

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
- Backend API: `http://localhost:8080`
- MinIO Console: `http://localhost:9001`

### 3. Chạy Local (Phát triển)
**Backend:**
```bash
cd backend
gradle bootRun
```
*(Hoặc tạo Gradle Wrapper bằng `gradle wrapper` rồi chạy `./gradlew bootRun`.)*

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
