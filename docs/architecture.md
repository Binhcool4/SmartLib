# Kiến trúc Hệ thống Quản lý Thư viện Sách Thông minh (Smart Library)

Tài liệu này mô tả kiến trúc chuẩn hóa của dự án **Smart Library (`SmartLib`)**, đối chiếu trực tiếp với [SRS v1.2](../SRS_He_thong_quan_ly_thu_vien_thong_minh_v1_2.docx) (`SRS-SLMS-v1.2`) và [Kế hoạch dự án](../Ke_hoach_du_an_thu_vien_thong_minh_theo_SRS_v1_2.xlsx), phục vụ lộ trình phát triển 6 tuần (14 tính năng `F01–F14`, 29 đầu việc `T01–T29`).

---

## 1. Quyết định kiến trúc cốt lõi: Modular Monolith

Theo SRS §2.2–2.3 (1 đơn vị thư viện, 1 cơ sở dữ liệu quan hệ MySQL 8.0, 1 kho đối tượng MinIO, 1 người thực hiện trong 6 tuần với quỹ 72 giờ), hệ thống áp dụng kiến trúc **Modular Monolith** thay vì Microservices phân tán:

- **1 ứng dụng Spring Boot 4.2 (`backend/`, Java 21, Gradle 9.9)** phân tách ranh giới rõ ràng thành 5 module nghiệp vụ độc lập (`identity`, `catalog`, `circulation`, `ai`, `analytics`) cùng gói nền tảng dùng chung (`common`), đối chiếu 1–1 với Bảng 5 của SRS v1.2.
- **1 ứng dụng React 18 + Vite 5 SPA (`frontend/`)** giao tiếp với Backend qua REST API `/api/**`.
- **1 hệ quản trị CSDL MySQL 8.0** quản lý phiên bản lược đồ qua **Flyway** (`V1__init_schema.sql`), đảm bảo giao dịch ACID chống âm tồn kho (`DR-01`, `DR-02`, `NFR-R01`).
- **1 dịch vụ lưu trữ đối tượng MinIO** tương thích S3 quản lý tập trung tệp ảnh bìa sách (`IF-05`).
- **Tích hợp AI phía máy chủ (`IF-06`)**: mọi truy vấn tới dịch vụ LLM & Embedding được bảo vệ hoàn toàn ở tầng Backend, kết hợp lưu trữ bền vững `book_embeddings` và `summary_cache` trong MySQL.

```mermaid
flowchart TD
    Browser["Trình duyệt Độc giả / Thủ thư / Admin (React 18 + Vite SPA)"]
    Frontend["Frontend Container (Nginx :80 / Vite :5173)"]
    Backend["Backend Modular Monolith (Spring Boot 4.2 + Gradle :8080)"]
    MySQL[("MySQL 8.0 (smart_library - 9 bảng Flyway)")]
    MinIO[("MinIO Object Storage (:9000/:9001 - smart-library-covers)")]
    AI["External AI Provider (OpenAI / Gemini LLM & Embedding API)"]

    Browser -->|HTTP/HTTPS| Frontend
    Browser -->|/api/** Bearer JWT| Backend
    Backend -->|JPA + Flyway ACID| MySQL
    Backend -->|MinioClient S3 SDK| MinIO
    Backend -->|Server-side API Key| AI
    Browser -->|Hiển thị ảnh bìa| MinIO
```

---

## 2. Cấu trúc thư mục chuẩn hóa

- **`backend/`** — Ứng dụng Spring Boot 4.2 sử dụng **Gradle Wrapper** (`gradlew`, `gradlew.bat`):
  - `backend/build.gradle`, `backend/settings.gradle`: Quản lý phụ thuộc (`spring-boot-starter-webmvc`, `data-jpa`, `security`, `validation`, `flyway-mysql`, `jjwt 0.12.6`, `minio 8.5.12`, `lombok`).
  - `backend/src/main/resources/application.yml`: Đọc toàn bộ biến nhạy cảm từ môi trường (`.env`) với giá trị mặc định an toàn cho local.
  - `backend/src/main/resources/db/migration/V1__init_schema.sql`: Khởi tạo 9 bảng cốt lõi (`users`, `categories`, `books`, `loans`, `reservations`, `fines`, `reviews`, `book_embeddings`, `summary_cache`).
  - `backend/Dockerfile`: Multi-stage build từ `eclipse-temurin:21-jdk-alpine` sang `eclipse-temurin:21-jre-alpine`.
- **`frontend/`** — Ứng dụng React SPA (`Vite 5`, `React Router v6`, `Axios`):
  - `frontend/vite.config.js`: Cấu hình dev proxy `/api` → `http://localhost:8080`.
  - `frontend/Dockerfile`: Multi-stage build từ `node:20-alpine` sang `nginx:alpine`.
- **`deployments/docker-compose.yml`** — Khởi chạy đồng bộ 4 dịch vụ `mysql` (kèm healthcheck), `minio`, `backend`, `frontend`.
- **`.github/workflows/ci.yml`** — Pipeline GitHub Actions tự động kiểm tra build Backend (Gradle + JDK 21) và Frontend (Node 20 + Vite) trên mỗi `push` / `pull_request` vào `main` và `develop`.
- **`docs/`** — Bộ tài liệu kỹ thuật & quản lý: `ARCHITECTURE.md`, `DAILY_WORK_PLAN.md`, `erd.md`, `api-spec.md`.
- **`scripts/seed_data.sql`** — Dữ liệu khởi tạo mẫu (tài khoản `ADMIN`/`LIBRARIAN`/`READER`, danh mục, đầu sách).

---

## 3. Phân tầng Backend (`com.smartlibrary`)

Mỗi module nghiệp vụ bên trong `com.smartlibrary` tuân thủ cấu trúc **4 tầng chuẩn**:
`controller/` (REST Endpoints & Validation) → `service/` (Nghiệp vụ & `@Transactional`) → `repository/` (Spring Data JPA) → `entity/` & `dto/` (Mô hình dữ liệu & Hợp đồng truyền tải).

| Gói (Package) | Mã SRS | Vai trò nghiệp vụ theo SRS v1.2 | Trạng thái hiện tại |
| --- | :---: | --- | --- |
| `common` | `COMMON` | `SecurityConfig`, `JwtConfig`, `MinioConfig`, `CorsConfig`, `GlobalExceptionHandler`, bọc phản hồi chuẩn `ApiResponse<T>` (`IF-04`) và `DateTimeUtil`. | `T03` đã dựng khung cấu hình chuẩn & compile sạch. |
| `identity` | `IAM` | Đăng ký, đăng nhập JWT, quản lý hồ sơ cá nhân, phân quyền RBAC 3 vai trò tách biệt (`READER`, `LIBRARIAN`, `ADMIN`), tạo tài khoản Thủ thư (`POST /api/admin/users`) và khóa/mở khóa tài khoản — **`F01`**. | Đã hoàn thành (`T04`, cập nhật tách 3 vai trò ngày 29/12/2026). |
| `catalog` | `CAT` | Quản lý danh mục (`Category`), đầu sách (`Book`), upload ảnh bìa lên MinIO, tìm kiếm/lọc cơ bản (`LIBRARIAN`/`ADMIN`), đánh giá 1–5 sao & kiểm duyệt bình luận (`Review`) — **`F02`, `F08`**. | Đã hoàn thành CRUD & MinIO (`T06`). Triển khai đánh giá tại `T16`, `T17`. |
| `circulation` | `CIRC` | Mượn/trả sách (`Loan`), **chỉ `READER` được phép mượn sách** (`LIBRARIAN`/`ADMIN` không tự mượn, chỉ lập phiếu hộ Độc giả), kiểm soát bất biến tồn kho (`0 <= available_copies <= total_copies`), đặt trước hàng đợi `FIFO` (`Reservation`), tự gia hạn và tự động tính/thu phạt quá hạn (`Fine`) — **`F03`, `F09`, `F10`, `F14`**. | Đã hoàn thành mượn/trả & chặn nhân viên tự mượn (`T08`, 29/12/2026). Triển khai tiếp tại `T18–T20`, `T28–T29`. |
| `ai` | `AI` | Sinh vector `BookEmbedding`, Semantic Search (**`F04`**), tóm tắt sách có `SummaryCache` (**`F05`**), gợi ý theo lịch sử mượn (**`F06`**), RAG Chatbot trích dẫn sách (**`F11`**), Hybrid Search + Autocomplete (**`F12`**) và Auto-Tagging (**`F13`**). | Đã có khung `SummaryCache`, `AiService`, `AiController`. Triển khai tại `T13–T15`, `T22–T27`. |
| `analytics` | `ANL` | Tổng hợp thống kê lượt mượn/trả theo ngày/tuần/tháng và trích xuất danh sách phiếu sắp đến hạn / đã quá hạn trên giao diện Admin — **`F07`**. | Đã có khung `AnalyticsOverviewDto`, `AnalyticsService`, `AnalyticsController`. Hoàn thiện tại `T15`. |

---

## 4. Phân tầng Frontend (`frontend/src`)

- **`src/api/`**: `axiosClient.js` tự động đính kèm header `Authorization: Bearer <token>` từ `localStorage`; tách riêng từng client theo module: `authApi.js`, `bookApi.js`, `loanApi.js`, `aiApi.js`, `analyticsApi.js`.
- **`src/context/AuthContext.jsx`**: Lưu trữ trạng thái phiên đăng nhập (`user`, `login`, `logout`) và cờ vai trò (`isReader`, `isLibrarian`, `isAdmin`, `isStaff`).
- **`src/layouts/`**: Tách biệt `ReaderLayout.jsx` (Navbar, nội dung chính, Footer, hỗ trợ mobile `360px+` — ẩn nút mượn sách và tab `Phiếu mượn` đối với `LIBRARIAN`/`ADMIN`) và `AdminLayout.jsx` (Sidebar nghiệp vụ cho `LIBRARIAN`/`ADMIN`; mục `Quản lý người dùng` chỉ hiện cho `ADMIN`).
- **`src/components/`**:
  - `common/`: `Navbar`, `Sidebar`, `Footer`, `ProtectedRoute`, `Pagination`, `Loading`.
  - `book/`: `BookCard`, `BookFilter`, `ReviewSection` (`F08`), `AiSummaryModal` (`F05`).
  - `ai/`: `HybridSearchBar` (`F04`, `F12`), `RagChatbotWidget` (`F11`).
- **`src/pages/`**:
  - `auth/`: `LoginPage.jsx`, `RegisterPage.jsx` (`T05`).
  - `reader/`: `HomePage.jsx`, `BookDetailPage.jsx`, `MyLoansPage.jsx`, `MyReservationsPage.jsx` (`T07`, `T09`, `T18`, `T21`).
  - `admin/`: `DashboardPage.jsx`, `ManageBooksPage.jsx`, `ManageLoansPage.jsx`, `ManageFinesPage.jsx`, `ManageReviewsPage.jsx`, `ManageUsersPage.jsx` (`T05`, `T07`, `T09`, `T15`, `T17`, `T27`, `T29`).
- **`src/routes/AppRoutes.jsx`** & **`src/utils/`**: Định tuyến tập trung có bảo vệ route (`/my-loans`, `/my-reservations` chỉ `READER`; `/admin`, `/admin/books`, `/admin/loans`, `/admin/fines`, `/admin/reviews` cho `LIBRARIAN`/`ADMIN`; `/admin/users` chỉ `ADMIN`) và tiện ích định dạng ngày giờ tiếng Việt `dd/MM/yyyy` (`formatDate.js`), hằng số vai trò (`constants.js`).
- `POST /api/admin/users` (`ADMIN` only) & `ManageUsersPage.jsx`: tạo tài khoản Thủ thư mới (`role = LIBRARIAN`).
- `GET /api/admin/loans/readers` (`LIBRARIAN` / `ADMIN`): tra cứu danh sách Độc giả đang hoạt động khi lập phiếu mượn tại quầy.

---

## 5. Kiến trúc Luồng xử lý AI & Cơ chế Chịu lỗi (`BR-04.01`, `NFR-R02`)

```mermaid
sequenceDiagram
    participant U as Độc giả / Admin (SPA)
    participant BE as Backend Module AI
    participant DB as MySQL (books / embeddings / summary_cache)
    participant LLM as External AI API (Embedding / Chat)

    Note over U,LLM: 1. Tóm tắt sách có Cache (F05)
    U->>BE: GET /api/ai/books/{id}/summary
    BE->>DB: SELECT summary_text FROM summary_cache WHERE book_id = id
    alt Cache Hit
        DB-->>BE: Bản tóm tắt đã lưu
        BE-->>U: 200 OK (cached=true, p95 <= 200ms)
    else Cache Miss
        BE->>LLM: Sinh tóm tắt từ thông tin đầu sách
        LLM-->>BE: Nội dung tóm tắt
        BE->>DB: UPSERT summary_cache(book_id, summary_text)
        BE-->>U: 200 OK (cached=false)
    end

    Note over U,LLM: 2. Hybrid Search & Chống ảo giác (F04, F12)
    U->>BE: GET /api/ai/search?q=...&mode=hybrid
    BE->>LLM: Sinh vector truy vấn (timeout ngắn)
    alt AI hoạt động bình thường
        LLM-->>BE: Query Vector
        BE->>DB: Đọc book_embeddings + điểm khớp từ khóa SQL
        BE-->>U: Xếp hạng kết hợp 0.6*Cosine + 0.4*Keyword
    else AI lỗi / chưa cấu hình AI_API_KEY
        BE->>DB: Fallback tìm kiếm từ khóa SQL (title, author, description)
        BE-->>U: 200 OK (fallbackMode=true, không gián đoạn tra cứu)
    end
```

1. **Chống ảo giác dữ liệu (`BR-04.01`)**: Trong mọi tính năng gợi ý sách (`F06`), tìm kiếm (`F04`, `F12`) và hỏi đáp RAG (`F11`), tầng `AiService` luôn đối chiếu danh sách `bookId` với bảng `books` trong MySQL trước khi trả về Frontend — tuyệt đối không hiển thị sách do LLM tự bịa.
2. **Tiết kiệm chi phí & tối ưu độ trễ (`DR-03`, `NFR-P03`)**: Vector ngữ nghĩa chỉ tính lại khi Admin thêm mới hoặc chỉnh sửa nội dung mô tả sách; bản tóm tắt sách được lưu cache bền vững theo `book_id`.
3. **Suy giảm nhẹ nhàng (`Graceful Degradation` — `NFR-R02`)**: Khi `AI_API_KEY` trống hoặc dịch vụ AI bên ngoài quá hạn phản hồi, hệ thống tự động chuyển về tìm kiếm từ khóa SQL và sách phổ biến, giữ cho toàn bộ nghiệp vụ thư viện vận hành liên tục 100%.
