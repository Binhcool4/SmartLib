# KẾ HOẠCH CÔNG VIỆC CHI TIẾT THEO NGÀY (DAILY WORK PLAN)

**Dự án:** Hệ thống Quản lý Thư viện Sách Thông minh (`Smart Library` / `SmartLib`)  
**Người thực hiện:** Triệu Quốc Bình | **GVHD / Mentor:** *(Tự thực hiện)*  
**Đặc tả tham chiếu:** [SRS_He_thong_quan_ly_thu_vien_thong_minh_v1_2.docx](../SRS_He_thong_quan_ly_thu_vien_thong_minh_v1_2.docx) (`SRS-SLMS-v1.2`)  
**Kế hoạch nguồn:** [Ke_hoach_du_an_thu_vien_thong_minh_theo_SRS_v1_2.xlsx](../Ke_hoach_du_an_thu_vien_thong_minh_theo_SRS_v1_2.xlsx)  
**Thiết kế UI/UX Figma:** `https://www.figma.com/design/k5zAd1bxxhtLnn9Vn0F9ha/D%E1%BB%B1-%C3%A1n-qu%E1%BA%A3n-l%C3%BD-th%C6%B0-vi%E1%BB%87n?node-id=0-1`  
**Địa chỉ truy cập Demo:** `http://221.121.2.161:3000`  
**GitHub Repo:** `https://github.com/Binhcool4/SmartLib`

---

## 1. Quy trình chuẩn khi bạn prompt mỗi ngày

Mỗi khi bắt đầu một đầu việc mới, bạn chỉ cần nhắn:
> **`"Hoàn thành công việc mã Txx (ngày DD/MM/YYYY) theo docs/DAILY_WORK_PLAN.md và commit chi tiết bằng tiếng Việt lên nhánh ..."`**

Trình tự thực hiện chuẩn 5 bước:
1. **Đọc đúng mục `Txx` (`DD/MM/YYYY`)** trong tài liệu này, đối chiếu yêu cầu trong `SRS-SLMS-v1.2` và rà soát các điểm `CX` / rủi ro `Rxx` liên quan.
2. **Triển khai mã nguồn Backend & Frontend** tuân thủ nghiêm ngặt ranh giới 5 module 4 tầng trong [ARCHITECTURE.md](ARCHITECTURE.md) (`identity`, `catalog`, `circulation`, `ai`, `analytics` + `common`).
3. **Chạy kiểm thử & kiểm tra build bắt buộc trước khi commit:**
   - Backend: `cd backend && ./gradlew.bat --no-daemon compileJava compileTestJava test`
   - Frontend: `cd frontend && npm run build`
4. **Cập nhật tiến độ đồng bộ:**
   - Đánh dấu `[x]` các mục checklist và đổi trạng thái `Txx` sang `` `Đã xong` `` trong `docs/DAILY_WORK_PLAN.md`.
   - Cập nhật trạng thái `Hoàn thành` và `Giờ thực tế` tương ứng trong file `Ke_hoach_du_an_thu_vien_thong_minh_theo_SRS_v1_2.xlsx` (hoặc Google Sheets).
5. **Commit chi tiết bằng tiếng Việt & Push:**
   - Commit code theo chuẩn Conventional Commits tiếng Việt (`feat(identity): ...`, `feat(catalog): ...`, `feat(circulation): ...`, `feat(ai): ...`, `test(...): ...`).
   - Commit cập nhật tài liệu tiến độ: `docs(plan): cập nhật hoàn thành công việc Txx ngày DD/MM/YYYY`.

---

## 2. Tổng quan lộ trình 6 tuần (29 Tasks — 63h ước tính / 72h quỹ giờ)

| Mã | Tuần | Ngày mục tiêu | Phân hệ | Tính năng | Ước tính | Trạng thái |
| :---: | :---: | :---: | --- | :---: | :---: | :---: |
| `T01` | 1 | 2026-12-07 | Quản lý & Đặc tả SRS | `F01–F14` | 2.0h | `Đã xong` |
| `T02` | 2 | 2026-12-15 | Database & ERD Flyway | `MVP + AI` | 3.0h | `Đã xong` |
| `T03` | 2 | 2026-12-17 | Kiến trúc, Khung BE/FE, Docker & CI | `MVP` | 3.0h | `Đã xong` |
| `T04` | 2 | 2026-12-20 | Identity (Backend) | `F01` | 3.0h | `Đã xong` |
| `T05` | 3 | 2026-12-22 | Identity (Frontend) | `F01` | 2.5h | `Đã xong` |
| `T06` | 3 | 2026-12-24 | Catalog & MinIO (Backend) | `F02` | 3.0h | `Đã xong` |
| `T07` | 3 | 2026-12-26 | Catalog (Frontend) | `F02` | 3.0h | `Đã xong` |
| `T08` | 3 | 2026-12-27 | Circulation — Mượn/Trả (Backend) | `F03` | 3.0h | `Đã xong` |
| `T09` | 4 | 2026-12-29 | Circulation — Mượn/Trả (Frontend) | `F03` | 2.5h | `Đã xong` |
| `T15` | 4 | 2026-12-30 | Analytics & Gợi ý sách (`BE + FE`) | `F06, F07` | 2.5h | `Cần làm` |
| `T16` | 4 | 2026-12-31 | Catalog — Đánh giá 1–5 sao (`BE + FE`) | `F08` | 2.0h | `Cần làm` |
| `T17` | 4 | 2027-01-01 | Catalog — Kiểm duyệt đánh giá (Thủ thư/Admin) | `F08` | 1.5h | `Cần làm` |
| `T18` | 4 | 2027-01-02 | Circulation — Đặt trước khi hết kho | `F09` | 2.0h | `Cần làm` |
| `T20` | 4 | 2027-01-03 | Circulation — API Tự gia hạn mượn | `F10` | 2.0h | `Cần làm` |
| `T19` | 5 | 2027-01-05 | Circulation — Hàng đợi FIFO khi trả sách | `F09` | 2.0h | `Cần làm` |
| `T21` | 5 | 2027-01-05 | Circulation — Giao diện Gia hạn (Reader/Thủ thư/Admin) | `F10` | 1.5h | `Cần làm` |
| `T28` | 5 | 2027-01-06 | Circulation — Tự động tính phạt quá hạn | `F14` | 2.0h | `Cần làm` |
| `T29` | 5 | 2027-01-07 | Circulation — Quản lý & Thu phạt (Thủ thư/Admin) | `F14` | 1.5h | `Cần làm` |
| `T13` | 5 | 2027-01-08 | AI — Semantic Search mô tả mơ hồ | `F04` | 2.5h | `Cần làm` |
| `T14` | 5 | 2027-01-09 | AI — Tóm tắt sách & `SummaryCache` | `F05` | 2.0h | `Cần làm` |
| `T10` | 5 | 2027-01-10 | QA — Seed Data & Integration Tests luồng chính | `F01–F03` | 2.5h | `Cần làm` |
| `T22` | 6 | 2027-01-11 | AI — Pipeline RAG truy xuất & trích dẫn sách | `F11` | 2.5h | `Cần làm` |
| `T23` | 6 | 2027-01-12 | AI — Giao diện `RagChatbotWidget` | `F11` | 2.0h | `Cần làm` |
| `T24` | 6 | 2027-01-12 | AI — Backend Hybrid Search (BM25 + Vector) | `F12` | 2.0h | `Cần làm` |
| `T25` | 6 | 2027-01-13 | AI — Giao diện `HybridSearchBar` Autocomplete | `F12` | 1.5h | `Cần làm` |
| `T26` | 6 | 2027-01-13 | AI — API Auto-Tagging gợi ý danh mục & tags | `F13` | 1.5h | `Cần làm` |
| `T27` | 6 | 2027-01-14 | AI — UI Thủ thư/Admin chọn/lưu nhanh Auto-Tagging | `F13` | 1.5h | `Cần làm` |
| `T11` | 6 | 2027-01-14 | QA — Kiểm thử tổng thể, đồng thời & tối ưu UI | `F01–F14` | 1.5h | `Cần làm` |
| `T12` | 6 | 2027-01-15 | DevOps — Đóng gói Docker, README & Bàn giao | Toàn hệ thống | 1.5h | `Cần làm` |

---

## 3. Chi tiết công việc từng ngày

---

### TUẦN 1: Khởi động dự án & Đặc tả yêu cầu (`F01–F14`)

#### Ngày 07/12/2026 — `T01`: Chốt phạm vi, viết backlog tính năng & lập đặc tả SRS v1.2
- **Trạng thái:** `Đã xong` | **Ước tính:** 2.0h (Thực tế: 2.0h) | **Ưu tiên:** Cao
- **Chi tiết công việc:**
  - [x] Xác định phạm vi 14 tính năng `F01–F14`, phân nhóm ưu tiên Bắt buộc (`F01–F03`), Nên có (`F04`, `F07–F10`, `F14`) và Có thể có (`F05–F06`, `F11–F13`).
  - [x] Hoàn thiện đặc tả `SRS_He_thong_quan_ly_thu_vien_thong_minh_v1_2.docx` (`SRS-SLMS-v1.2`) theo chuẩn IEEE 830-1998 & ISO/IEC/IEEE 29148:2018.
  - [x] Thiết lập 12 điểm quyết định `CX-01..CX-12`, ma trận truy vết Phụ lục A và bảng kế hoạch Excel.

---

### TUẦN 2: Thiết kế ERD, Dựng khung Modular Monolith & Khởi động Auth (`F01`)

#### Ngày 15/12/2026 — `T02`: Thiết kế ERD MySQL 9 bảng (Book, User, Loan, Reservation, Fine, Review, Embedding/Cache)
- **Trạng thái:** `Đã xong` | **Ước tính:** 3.0h (Thực tế: 3.0h) | **Ưu tiên:** Cao
- **Chi tiết công việc:**
  - [x] Thiết kế sơ đồ ERD MySQL 8.0 tại `docs/erd.md` cho 9 bảng: `users`, `categories`, `books`, `loans`, `reservations`, `fines`, `reviews`, `book_embeddings`, `summary_cache`.
  - [x] Viết Flyway migration nền `backend/src/main/resources/db/migration/V1__init_schema.sql`.
  - [x] Đảm bảo quan hệ khóa ngoại và ràng buộc `UNIQUE(book_id)` cho bảng vector và cache tóm tắt (`DR-01`, `DR-03`).

#### Ngày 17/12/2026 — `T03`: Tạo repo GitHub, dựng khung Backend + Frontend + Docker + CI
- **Trạng thái:** `Đã xong` | **Ước tính:** 3.0h (Thực tế: 3.0h) | **Ưu tiên:** Cao
- **Chi tiết công việc:**
  - [x] Khởi tạo Backend Spring Boot 4.2 + Gradle 9.9 (Java 21) chia `common` và 5 module nghiệp vụ 4 tầng (`identity`, `catalog`, `circulation`, `ai`, `analytics`), biên dịch sạch 0 lỗi/warning.
  - [x] Khởi tạo Frontend React 18 + Vite 5 (`api`, `components`, `context`, `layouts`, `pages`, `routes`, `utils`), pass `npm run build`.
  - [x] Cấu hình `deployments/docker-compose.yml` (MySQL 8.0, MinIO, Backend, Frontend), `.env.example`, `.github/workflows/ci.yml` và đẩy commit gốc lên `https://github.com/Binhcool4/SmartLib`.

#### Ngày 20/12/2026 — `T04`: Xây API đăng ký, đăng nhập JWT, hồ sơ & phân quyền Độc giả / Thủ thư (`F01`)
- **Trạng thái:** `Đã xong` | **Ước tính:** 3.0h | **Ưu tiên:** Cao | **Mã SRS:** `FR-01.01–04`, `BR-01.01`, `NFR-S01–S02`, `CX-12`
- **Phạm vi kỹ thuật (`backend/.../identity/` & `common/config/`):**
  - Xây dựng `JwtTokenProvider` và `JwtAuthenticationFilter` (tạo/xác thực Bearer JWT 24h, chặn tài khoản `active = false`).
  - Cập nhật `SecurityConfig`: mở public `/api/auth/**`, `GET /api/books/**`, `GET /api/categories/**`; bảo vệ `/api/admin/**` chỉ cho `ROLE_ADMIN`; các endpoint cá nhân yêu cầu đăng nhập.
  - DTOs: `RegisterRequest`, `LoginRequest`, `AuthResponse`, `UserProfileDto`, `UpdateProfileRequest`.
  - Endpoints:
    - `POST /api/auth/register` (chuẩn hóa email trim/lowercase, băm mật khẩu BCrypt, gán `READER`, trả JWT).
    - `POST /api/auth/login` (trả thông báo lỗi chung khi sai email/mật khẩu).
    - `GET /api/users/me`, `PUT /api/users/me` (xem/cập nhật họ tên, đổi mật khẩu).
    - `GET /api/admin/users` (lọc role, active, từ khóa), `PATCH /api/admin/users/{id}/status` (khóa/mở khóa, chặn tự khóa chính mình).
  - Thêm `DataInitializer` (hoặc seed admin mặc định qua biến môi trường khi DB chưa có `ADMIN`).
- **Checklist & Kiểm chứng (`AC-01.1`, `AC-01.2`):**
  - [x] Đăng ký hợp lệ tạo `READER`, trùng email trả `409 EMAIL_ALREADY_EXISTS`.
  - [x] Đăng nhập trả JWT hợp lệ; `READER` gọi `/api/admin/users` nhận `403`; tài khoản bị khóa không dùng tiếp được token cũ.
  - [x] Viết unit tests (`AuthServiceTest`) & pass `./gradlew.bat --no-daemon test --tests "*ServiceTest"`.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(identity): hoàn thành API đăng ký, đăng nhập JWT, hồ sơ và phân quyền F01 ngày 20/12/2026

  - Bổ sung JwtTokenProvider, JwtAuthenticationFilter và phân quyền RBAC READER/ADMIN
  - Triển khai POST /api/auth/register, POST /api/auth/login với BCrypt và chuẩn hóa email
  - Triển khai GET/PUT /api/users/me và quản trị người dùng /api/admin/users
  - Bổ sung kiểm thử tích hợp cho AC-01.1 và AC-01.2
  ```

---

### TUẦN 3: Giao diện Auth (`F01`), Quản lý Sách & MinIO (`F02`) & API Mượn/Trả (`F03`)

#### Ngày 22/12/2026 — `T05`: Hoàn thiện giao diện đăng nhập, đăng ký, hồ sơ & điều hướng theo vai trò (`F01`)
- **Trạng thái:** `Đã xong` | **Ước tính:** 2.5h | **Ưu tiên:** Cao | **Mã SRS:** `FR-01.01–04`, `IF-01–03`, `NFR-U01`, `CX-10`
- **Phạm vi kỹ thuật (`frontend/src/`):**
  - Hoàn thiện `authApi.js` và `AuthContext.jsx` (tự động gọi `GET /api/users/me` khôi phục phiên khi F5 trang, xử lý `401` tự đăng xuất).
  - Nâng cấp `ProtectedRoute.jsx` hỗ trợ kiểm tra danh sách `allowedRoles` (`READER`, `ADMIN`).
  - Xây dựng giao diện `LoginPage.jsx`, `RegisterPage.jsx`, modal/trang Hồ sơ cá nhân trên `Navbar.jsx` và trang `ManageUsersPage.jsx` cho Admin (lọc, khóa/mở khóa tài khoản).
- **Checklist & Kiểm chứng (`AC-01.1–02`, `AC-IF.1`):**
  - [x] Luồng đăng ký → đăng nhập → điều hướng đúng layout (`ADMIN` vào `/admin/books`, `READER` về `/`), bám sát Stitch `DangNhap.html`.
  - [x] Chặn `READER` truy cập đường dẫn `/admin/*`; giao diện responsive `360px` và `1024px+` kèm `ProfileModal` và `ManageUsersPage`.
  - [x] Pass `npm run build`.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(frontend,identity): hoàn thành giao diện đăng nhập, đăng ký, quản trị user và bảo vệ route theo vai trò
  ```

#### Ngày 24/12/2026 — `T06`: Xây API CRUD danh mục & đầu sách, upload ảnh bìa MinIO và tìm kiếm/lọc cơ bản (`F02`)
- **Trạng thái:** `Đã xong` | **Ước tính:** 3.0h | **Ưu tiên:** Cao | **Mã SRS:** `FR-02.01–03`, `BR-02.01–02`, `IF-05`, `CX-08`, `CX-09`
- **Phạm vi kỹ thuật (`backend/.../catalog/`):**
  - Xây dựng `MinioStorageService`: tự khởi tạo bucket `smart-library-covers` nếu chưa có, kiểm tra MIME ảnh (`image/jpeg`, `image/png`, `image/webp`) ≤ 5 MB, upload và trả `coverUrl`.
  - Flyway `V2__add_book_tags_and_soft_delete.sql` (nếu cần bổ sung cột `tags`, `active` cho xóa mềm sách và `visible` cho `reviews`).
  - Public API:
    - `GET /api/categories`
    - `GET /api/books` (phân trang `page`, `size`, tìm từ khóa `keyword` theo `title`/`author`/`isbn`, lọc `categoryId`, `availableOnly`).
    - `GET /api/books/{id}` (kèm điểm đánh giá trung bình & số lượng nhận xét).
  - Admin API (`/api/admin/categories/**`, `/api/admin/books/**`): CRUD danh mục & sách, upload ảnh bìa `MultipartFile`, kiểm tra bất biến `0 <= available_copies <= total_copies` (`BR-02.01`), chặn xóa danh mục còn sách (`BR-02.02`).
- **Checklist & Kiểm chứng (`AC-02.1`):**
  - [x] `MinioStorageService` kiểm tra định dạng JPEG/PNG/WebP ≤ 5 MB, tự tạo bucket `smart-library-covers` và trả URL công khai.
  - [x] Tìm kiếm/lọc phân trang chính xác; chặn giảm `total_copies` xuống dưới số sách đang cho mượn (`BookServiceTest`).
  - [x] Pass `./gradlew.bat --no-daemon test --tests "*ServiceTest"`.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(catalog): hoàn thành API CRUD danh mục, đầu sách, upload ảnh bìa MinIO và lọc sách F02
  ```

#### Ngày 26/12/2026 — `T07`: Giao diện danh sách sách, bộ lọc, chi tiết sách & trang Quản lý sách (`F02`)
- **Trạng thái:** `Đã xong` | **Ước tính:** 3.0h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-02.01–02`, `IF-01–03`
- **Phạm vi kỹ thuật (`frontend/src/`):**
  - Hoàn thiện `bookApi.js` (gồm upload `FormData` cho ảnh bìa).
  - Dựng `HomePage.jsx` với `BookFilter.jsx`, lưới `BookCard.jsx` (ảnh bìa, tác giả, thể loại, huy hiệu `Còn X cuốn` / `Hết sách`), `Pagination.jsx`.
  - Dựng `BookDetailPage.jsx` hiển thị chi tiết đầu sách, tồn kho và khu vực thao tác Mượn / Đặt trước / Tóm tắt AI.
  - Dựng `ManageBooksPage.jsx` cho Admin: CRUD danh mục & đầu sách, preview ảnh bìa tải lên.
- **Checklist & Kiểm chứng (`AC-02.1`, `AC-IF.1`):**
  - [x] Lọc theo danh mục, từ khóa, tình trạng còn sách theo Design System Stitch `Scholarly Modern` (`KhamPha.html`, `ChiTietSach.html`).
  - [x] Trang `ManageBooksPage` (`QuanLySach.html`) hỗ trợ CRUD danh mục/sách, upload ảnh bìa MinIO và ẩn/khôi phục sách; pass `npm run build`.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(frontend,catalog): hoàn thành trang danh sách sách, chi tiết sách và quản trị đầu sách F02
  ```

#### Ngày 27/12/2026 — `T08`: Xây API mượn/trả sách, kiểm tra ràng buộc tồn kho (>0) & tự động tính hạn trả/quá hạn (`F03`)
- **Trạng thái:** `Đã xong` | **Ước tính:** 3.0h | **Ưu tiên:** Cao | **Mã SRS:** `FR-03.01–04`, `BR-03.01`, `DR-02`, `NFR-R01`, `CX-01`
- **Phạm vi kỹ thuật (`backend/.../circulation/`):**
  - Sử dụng Pessimistic Write Lock (`@Lock(LockModeType.PESSIMISTIC_WRITE)`) trên bản ghi `Book` khi mượn/trả để chống Race Condition âm tồn kho (`NFR-R01`).
  - `POST /api/loans`: kiểm tra `available_copies > 0`, độc giả không vượt quá 5 phiếu đang mở, chưa mượn trùng cuốn sách đó chưa trả, không nợ phạt chưa đóng → giảm `available_copies` đi 1, tạo `Loan` với `due_at = borrowed_at + 14 ngày` (`CX-01`).
  - `POST /api/loans/{id}/return`: cập nhật `returned_at`, chuyển `RETURNED`, hoàn trả `+1` vào `available_copies`.
  - `GET /api/loans/my` (của độc giả) và `GET /api/admin/loans` (lọc theo trạng thái `BORROWED`, `OVERDUE`, `RETURNED`, từ khóa độc giả/sách).
  - Tác vụ `@Scheduled` (hoặc cập nhật on-read kết hợp scheduled job) chuyển phiếu quá `due_at` sang `OVERDUE`.
- **Checklist & Kiểm chứng (`AC-03.1`, `AC-NFR.1`):**
  - [x] Mượn khi `available_copies = 0` trả `422 OUT_OF_STOCK`; khóa bản ghi `Book` bằng `PESSIMISTIC_WRITE` chống âm kho (`LoanServiceTest`).
  - [x] Trả sách khôi phục đúng tồn kho; tác vụ `@Scheduled` & on-read tự cập nhật phiếu quá hạn sang `OVERDUE`.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(circulation): hoàn thành API mượn trả sách, khóa chống âm tồn kho và theo dõi quá hạn F03
  ```

---

### TUẦN 4: UI Mượn/Trả (`F03`), Thống kê (`F07`), Đánh giá (`F08`), Đặt trước (`F09`) & Gia hạn (`F10`)

#### Ngày 29/12/2026 — `T09`: Giao diện quản lý phiếu mượn, trả sách & lịch sử mượn của độc giả (`F03`)
- **Trạng thái:** `Đã xong` | **Ước tính:** 2.5h | **Ưu tiên:** Cao | **Mã SRS:** `FR-03.03–04`, `IF-01–03`
- **Phạm vi kỹ thuật (`frontend/src/`):**
  - Hoàn thiện `loanApi.js`, tích hợp nút **Mượn sách** trên `BookDetailPage.jsx`.
  - Dựng `MyLoansPage.jsx`: tab lọc `Đang mượn`, `Quá hạn`, `Đã trả`, hiển thị hạn trả `dd/MM/yyyy` và cảnh báo màu/nhãn khi sắp hoặc quá hạn.
  - Dựng `ManageLoansPage.jsx` cho Admin: tìm kiếm phiếu mượn, tạo phiếu mượn tại quầy và nút xác nhận **Trả sách**.
- **Checklist & Kiểm chứng (`AC-03.1`, `AC-IF.1`):**
  - [x] Độc giả mượn sách → số lượng tồn trên UI giảm ngay → xem được trong `Phiếu mượn của tôi` (có cảnh báo `Sắp đến hạn` / `Quá hạn`) → Admin bấm Trả sách hoàn kho chính xác.
  - [x] Hoàn thiện `ManageLoansPage.jsx` hỗ trợ lọc trạng thái, tìm kiếm, lập phiếu mượn tại quầy và xác nhận trả sách; pass `npm run build`.
  - [x] **[Cập nhật 29/12/2026 — Tách 3 vai trò]** Tách riêng `READER` (Độc giả), `LIBRARIAN` (Thủ thư) và `ADMIN` (Quản trị viên). Chặn `LIBRARIAN`/`ADMIN` tự mượn sách (`403 STAFF_CANNOT_BORROW`, ẩn nút mượn & tab `Phiếu mượn`); chỉ `ADMIN` truy cập `/admin/users` và tạo tài khoản Thủ thư (`POST /api/admin/users`); cả `LIBRARIAN` & `ADMIN` dùng `/admin/loans`, `/api/admin/loans/readers` để lập phiếu hộ Độc giả.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(frontend,circulation): hoàn thành giao diện Phiếu mượn của tôi và trang Quản lý mượn trả F03
  ```

#### Ngày 30/12/2026 — `T15`: Gợi ý sách theo lịch sử mượn (`F06`) & Thống kê/nhắc hạn trên Thủ thư/Admin (`F07`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.5h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-07.01–02`, `FR-06.01`, `IF-02`
- **Phạm vi kỹ thuật (`analytics/`, `ai/` & Frontend):**
  - Backend `analytics/`: `GET /api/admin/analytics/overview` (tổng sách, bản sách đang mượn, quá hạn, chuỗi thống kê lượt mượn/trả theo ngày/tuần/tháng) và `GET /api/admin/analytics/overdue` (danh sách phiếu sắp đến hạn trong 2 ngày & phiếu đã quá hạn).
  - Backend `ai/`: `GET /api/ai/recommendations` phân tích các `category_id` / tác giả từ lịch sử `loans` của độc giả để gợi ý sách chưa mượn; fallback top sách mượn nhiều/đánh giá cao cho khách mới.
  - Frontend: Hoàn thiện `DashboardPage.jsx` cho Thủ thư/Admin và mục **"Gợi ý dành cho bạn"** trên `HomePage.jsx`.
- **Checklist & Kiểm chứng (`AC-07.1`, `AC-06.1`):**
  - [ ] Dashboard Thủ thư/Admin khớp số liệu thực tế và liệt kê đúng các phiếu sắp/quá hạn.
  - [ ] Mục gợi ý trả sách phù hợp lịch sử mượn và có fallback khi tài khoản mới chưa mượn sách nào.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(analytics,ai): hoàn thành Dashboard thống kê nhắc hạn F07 và gợi ý sách theo lịch sử mượn F06
  ```

#### Ngày 31/12/2026 — `T16`: API & UI đánh giá 1–5 sao, bình luận sau khi mượn sách (`F08`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.0h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-08.01`, `BR-08.01`, `NFR-S03`, `CX-05`
- **Phạm vi kỹ thuật (`catalog/` & `ReviewSection.jsx`):**
  - Backend: Entity `Review`, `ReviewRepository`, `ReviewService`, `GET /api/books/{id}/reviews`, `POST /api/books/{id}/reviews` (kiểm tra độc giả đã từng có `Loan` cho `bookId` đó, chặn đánh giá trùng lần 2 trả `409 ALREADY_REVIEWED`, validate `rating` 1..5).
  - Frontend: Hoàn thiện `ReviewSection.jsx` trong `BookDetailPage.jsx` (hiển thị sao trung bình, danh sách nhận xét và biểu mẫu gửi đánh giá cho độc giả đủ điều kiện).
- **Checklist & Kiểm chứng (`AC-08.1`):**
  - [ ] Độc giả chưa mượn sách không thể gửi đánh giá; độc giả đã mượn gửi được 1 lần và điểm sao trung bình cập nhật đúng.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(catalog): hoàn thành API và giao diện đánh giá 1-5 sao, nhận xét sách F08
  ```

#### Ngày 01/01/2027 — `T17`: Trang kiểm duyệt & ẩn bình luận vi phạm cho Thủ thư/Admin (`F08`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 1.5h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-08.02`, `IF-02`
- **Phạm vi kỹ thuật (`catalog/` & `ManageReviewsPage.jsx`):**
  - Backend: `GET /api/admin/reviews` (lọc theo sách, điểm sao, trạng thái hiển thị) và `PATCH /api/admin/reviews/{id}/visibility` (`visible = true/false`). Chỉ tính điểm trung bình trên các đánh giá có `visible = true`.
  - Frontend: Hoàn thiện `ManageReviewsPage.jsx` cho phép Thủ thư/Admin rà soát và ẩn/hiện bình luận.
- **Checklist & Kiểm chứng (`AC-08.1`):**
  - [ ] Khi Thủ thư/Admin ẩn một bình luận vi phạm, bình luận đó biến mất khỏi trang chi tiết sách công khai và điểm sao trung bình được tính lại ngay.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(catalog,admin): hoàn thành chức năng kiểm duyệt và ẩn bình luận vi phạm cho Admin F08
  ```

#### Ngày 02/01/2027 — `T18`: API & UI đặt giữ chỗ khi tồn kho = 0 (`F09`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.0h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-09.01`, `BR-09.01`, `CX-03`
- **Phạm vi kỹ thuật (`circulation/` & `MyReservationsPage.jsx`):**
  - Backend: Entity `Reservation`, `POST /api/reservations` (chỉ cho phép khi `available_copies == 0`, chặn nếu vẫn còn sách trên kệ hoặc độc giả đã đặt/đang mượn cuốn đó, tự tính `queue_position` theo FIFO), `DELETE /api/reservations/{id}` (hủy đặt trước), `GET /api/reservations/my`.
  - Frontend: Hiển thị nút **Đặt trước giữ chỗ** trên `BookDetailPage.jsx` khi sách hết kho và hoàn thiện trang `MyReservationsPage.jsx` hiển thị vị trí hàng đợi.
- **Checklist & Kiểm chứng (`AC-09.1`):**
  - [ ] Đặt trước khi `available_copies > 0` bị từ chối `422`; khi `= 0` xếp đúng vị trí `1, 2, 3...` theo thời gian tạo.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(circulation): hoàn thành API và giao diện đặt trước sách khi hết kho F09
  ```

#### Ngày 03/01/2027 — `T20`: API kiểm tra điều kiện gia hạn & cập nhật hạn trả (`F10`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.0h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-10.01`, `BR-10.01`, `CX-02`
- **Phạm vi kỹ thuật (`backend/.../circulation/`):**
  - `POST /api/loans/{id}/renew`: kiểm tra chủ sở hữu phiếu (hoặc `LIBRARIAN`/`ADMIN`), trạng thái đang `BORROWED` và chưa quá `due_at`, `renew_count < 2` (`CX-02`), và đầu sách không có bản ghi `Reservation` nào đang `WAITING`.
  - Khi hợp lệ: tăng `renew_count` lên 1 và cộng thêm 7 ngày vào `due_at`.
- **Checklist & Kiểm chứng (`AC-10.1`):**
  - [ ] Gia hạn hợp lệ tối đa 2 lần; trả mã lỗi `422` cụ thể khi đã quá hạn, vượt số lần gia hạn hoặc có người đang đặt trước.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(circulation): hoàn thành API tự gia hạn phiếu mượn trực tuyến và kiểm tra ràng buộc F10
  ```

---

### TUẦN 5: Hàng đợi FIFO (`F09`), UI Gia hạn (`F10`), Phạt quá hạn (`F14`), AI Search/Tóm tắt (`F04–F05`) & Seed/Test

#### Ngày 05/01/2027 (Buổi 1) — `T19`: Quản lý hàng đợi đặt trước FIFO & ưu tiên giữ chỗ khi trả sách (`F09`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.0h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-09.02`, `BR-09.01`
- **Phạm vi kỹ thuật (`circulation/` & Admin UI):**
  - Tích hợp vào `LoanService.returnBook()`: khi có sách trả về, nếu tồn tại hàng đợi `WAITING` của đầu sách đó thì chuyển người đứng đầu (`queue_position` nhỏ nhất) sang `READY_FOR_PICKUP` (giữ chỗ 48h, chưa cộng trả ra tồn kho tự do), đồng thời cập nhật lại thứ tự hàng đợi.
  - Bổ sung API & tab trên `ManageLoansPage.jsx` cho Thủ thư/Admin theo dõi hàng đợi đặt trước và xác nhận giao sách cho người `READY_FOR_PICKUP`.
- **Checklist & Kiểm chứng (`AC-09.1`):**
  - [ ] Hai độc giả A, B đặt trước → khi C trả sách, A tự động chuyển sang `READY_FOR_PICKUP` và chỉ A (hoặc Thủ thư/Admin giao cho A) mượn được bản giữ chỗ đó.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(circulation): hoàn thiện luồng ưu tiên hàng đợi đặt trước FIFO khi sách được trả về F09
  ```

#### Ngày 05/01/2027 (Buổi 2) — `T21`: UI tự gia hạn mượn sách cho Độc giả & hỗ trợ gia hạn cho Thủ thư/Admin (`F10`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 1.5h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-10.01`, `IF-01–02`
- **Phạm vi kỹ thuật (`frontend/src/`):**
  - Bổ sung nút **Gia hạn (+7 ngày)** kèm hiển thị số lượt đã gia hạn (`renewCount/2`) trên `MyLoansPage.jsx` và `ManageLoansPage.jsx`.
  - Vô hiệu hóa nút hoặc hiển thị tooltip giải thích rõ khi phiếu đã quá hạn hoặc hết lượt gia hạn.
- **Checklist & Kiểm chứng (`AC-10.1`):**
  - [ ] Thao tác gia hạn cập nhật ngay ngày hẹn trả mới trên giao diện Độc giả và Admin.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(frontend,circulation): hoàn thành giao diện tự gia hạn mượn sách cho Độc giả và Admin F10
  ```

#### Ngày 06/01/2027 — `T28`: Tự động tính số ngày trễ hạn, tiền phạt & hiển thị công nợ trên phiếu mượn (`F14`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.0h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-14.01`, `BR-14.01`, `BR-03.01`, `CX-04`
- **Phạm vi kỹ thuật (`circulation/` & `MyLoansPage.jsx`):**
  - Entity `Fine`, `FineRepository`, `FineService`: tính số ngày trễ `CEIL(returned_at - due_at)` × `5.000 VND/ngày` (trần tối đa `200.000 VND`) khi trả sách quá hạn, đồng thời hiển thị tiền phạt tạm tính cho các phiếu đang `OVERDUE`.
  - Bổ sung kiểm tra chặn mượn sách mới (`422 UNPAID_FINE_EXISTS`) nếu độc giả đang có khoản phạt `paid = false`.
- **Checklist & Kiểm chứng (`AC-14.1`):**
  - [ ] Trả sách trễ 4 ngày tự động sinh khoản phạt `20.000 VND` (`paid = false`) và chặn mượn mới cho đến khi thanh toán.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(circulation): hoàn thành tự động tính tiền phạt quá hạn và kiểm soát công nợ độc giả F14
  ```

#### Ngày 07/01/2027 — `T29`: Chức năng xác nhận thanh toán & lưu lịch sử thu phạt quá hạn cho Thủ thư/Admin (`F14`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 1.5h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-14.02`, `IF-02–03`
- **Phạm vi kỹ thuật (`circulation/` & `ManageFinesPage.jsx`):**
  - Backend: `GET /api/admin/fines` (lọc `paid = false/true`, tìm theo độc giả), `POST /api/admin/fines/{id}/pay` (đánh dấu `paid = true`, lưu `paid_at`).
  - Frontend: Hoàn thiện `ManageFinesPage.jsx` hiển thị tổng tiền phạt chưa thu, lịch sử thu phạt và nút **Xác nhận đã thu**.
- **Checklist & Kiểm chứng (`AC-14.1`):**
  - [ ] Sau khi Thủ thư/Admin bấm xác nhận thu phạt, trạng thái chuyển sang `Đã thanh toán` và độc giả mượn lại được sách mới bình thường.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(circulation,admin): hoàn thành API và trang quản lý, xác nhận thu phạt quá hạn F14
  ```

#### Ngày 08/01/2027 — `T13`: Tìm kiếm sách bằng mô tả mơ hồ (AI Semantic Search — `F04`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.5h | **Ưu tiên:** Trung bình | **Mã SRS:** `FR-04.01`, `BR-04.01`, `IF-06`, `CX-06`
- **Phạm vi kỹ thuật (`backend/.../ai/` & Frontend):**
  - Entity `BookEmbedding`, `EmbeddingClient`: tự động sinh/cập nhật vector ngữ nghĩa từ `title + author + category + description + tags` khi thêm/sửa sách (và API admin re-index cho sách mẫu).
  - `GET /api/ai/search?q=`: sinh vector câu truy vấn, tính độ tương đồng Cosine với `book_embeddings`, lọc ngưỡng liên quan và trả danh sách sách thực tế trong DB kèm `% độ phù hợp` (tự fallback tìm kiếm SQL khi thiếu/lỗi `AI_API_KEY`).
- **Checklist & Kiểm chứng (`AC-04.1`, `AC-NFR.2`):**
  - [ ] Nhập câu mô tả tự nhiên không chứa tên sách vẫn trả đúng đầu sách liên quan nhất kèm điểm tương đồng.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(ai): hoàn thành sinh vector embedding và tìm kiếm sách theo ngữ nghĩa mơ hồ F04
  ```

#### Ngày 09/01/2027 — `T14`: Tóm tắt nội dung sách bằng AI & cache theo `book_id` (`F05`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.0h | **Ưu tiên:** Thấp | **Mã SRS:** `FR-05.01`, `DR-03`, `NFR-P03`, `CX-06`
- **Phạm vi kỹ thuật (`ai/` & `AiSummaryModal.jsx`):**
  - Backend: `GET /api/ai/books/{id}/summary` kiểm tra `summary_cache` theo `book_id`; nếu đã có trả ngay (`cached = true`), nếu chưa có gọi LLM tóm tắt ngắn gọn + gạch đầu dòng các ý chính rồi lưu vào `summary_cache`. Xóa/làm mới cache khi sách cập nhật mô tả.
  - Frontend: Hoàn thiện `AiSummaryModal.jsx` trên `BookDetailPage.jsx`.
- **Checklist & Kiểm chứng (`AC-05.1`):**
  - [ ] Lần mở đầu sinh tóm tắt chuẩn; lần mở thứ hai trả tức thì từ cache (`< 200 ms`).
- **Mẫu commit tiếng Việt:**
  ```text
  feat(ai): hoàn thành chức năng tóm tắt nội dung sách bằng AI kèm SummaryCache F05
  ```

#### Ngày 10/01/2027 — `T10`: Tạo dữ liệu mẫu (`seed_data.sql`) & kiểm thử tích hợp các luồng chính (`F01–F03`, `F09–F10`, `F14`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.5h | **Ưu tiên:** Cao | **Mã SRS:** `AC-01.1..AC-03.1`, `AC-09.1`, `AC-10.1`, `AC-14.1`, `AC-NFR.1`
- **Phạm vi kỹ thuật (`scripts/seed_data.sql` & `backend/src/test/`):**
  - Mở rộng `scripts/seed_data.sql` phong phú (tài khoản `ADMIN`, `LIBRARIAN` & nhiều `READER`, 8+ danh mục, 25+ đầu sách đa lĩnh vực, phiếu đang mượn/quá hạn/đã trả, hàng đợi đặt trước, đánh giá mẫu).
  - Bổ sung bộ JUnit 5 Integration Tests kiểm chứng phân quyền JWT, bất biến tồn kho, chống race condition 20 luồng mượn đồng thời, hàng đợi FIFO, điều kiện gia hạn và công thức phạt.
- **Checklist & Kiểm chứng:**
  - [ ] Dữ liệu seed nạp sạch, phục vụ tốt mọi kịch bản demo; toàn bộ integration tests Backend xanh 100%.
- **Mẫu commit tiếng Việt:**
  ```text
  test(circulation,identity): bổ sung bộ dữ liệu mẫu phong phú và kiểm thử tích hợp luồng lưu thông cốt lõi
  ```

---

### TUẦN 6: AI RAG Chatbot (`F11`), Hybrid Search (`F12`), Auto-Tagging (`F13`), Nghiệm thu & Deploy

#### Ngày 11/01/2027 — `T22`: Xây dựng luồng RAG truy xuất nội dung/mục lục sách & trích dẫn nguồn (`F11`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.5h | **Ưu tiên:** Thấp | **Mã SRS:** `FR-11.01`, `BR-04.01`, `IF-06`
- **Phạm vi kỹ thuật (`backend/.../ai/`):**
  - `POST /api/ai/chat`: nhận câu hỏi của độc giả (và `bookId` tùy chọn nếu đang hỏi tại trang chi tiết 1 cuốn sách), truy xuất top-k đầu sách/mô tả/mục lục liên quan nhất từ `book_embeddings`, đưa vào system prompt ràng buộc chỉ trả lời dựa trên ngữ cảnh thư viện.
  - Đối chiếu và đính kèm mảng `citations` (`bookId`, `title`, `author`) đã xác thực tồn tại trong MySQL; từ chối lịch sự câu hỏi ngoài phạm vi sách thư viện.
- **Checklist & Kiểm chứng (`AC-11.1`):**
  - [ ] Trả lời sát nội dung sách kèm trích dẫn đúng `bookId`; không bịa sách ngoài DB và từ chối câu hỏi ngoài lề.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(ai): hoàn thành pipeline RAG Chatbot truy xuất tri thức sách và trích dẫn nguồn F11
  ```

#### Ngày 12/01/2027 (Buổi 1) — `T23`: Giao diện AI Chatbot hỏi đáp trực tiếp với nội dung sách (`F11`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.0h | **Ưu tiên:** Thấp | **Mã SRS:** `FR-11.01`, `IF-01`
- **Phạm vi kỹ thuật (`frontend/src/components/ai/RagChatbotWidget.jsx`):**
  - Dựng widget chat nổi ở góc màn hình (và nút "Hỏi AI về cuốn sách này" trên `BookDetailPage`), hỗ trợ lịch sử hội thoại trong phiên, trạng thái đang trả lời, thẻ sách trích dẫn click mở thẳng trang chi tiết sách và thông báo thân thiện khi dịch vụ AI tạm ngưng.
- **Checklist & Kiểm chứng (`AC-11.1`, `AC-IF.1`):**
  - [ ] Trải nghiệm hỏi đáp mượt trên cả mobile `360px` và desktop `1024px`, click thẻ trích dẫn điều hướng đúng sách.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(frontend,ai): hoàn thành giao diện RagChatbotWidget hỏi đáp sách kèm thẻ trích dẫn F11
  ```

#### Ngày 12/01/2027 (Buổi 2) — `T24`: Tích hợp Hybrid Search (BM25/Full-text + Vector ngữ nghĩa) & sửa lỗi chính tả (`F12`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 2.0h | **Ưu tiên:** Thấp | **Mã SRS:** `FR-12.01`, `NFR-R02`, `CX-07`
- **Phạm vi kỹ thuật (`backend/.../ai/` & `catalog/`):**
  - Xây dựng bộ xếp hạng kết hợp điểm khớp từ khóa/fuzzy (xử lý sai chính tả nhẹ trên `title`, `author`, `tags`) và điểm tương đồng Cosine vector (`0.6 * vectorScore + 0.4 * keywordScore` theo `CX-07`).
  - Bổ sung endpoint `GET /api/ai/suggest?q=` phục vụ gợi ý từ khóa/tiêu đề sách cực nhanh (`p95 <= 250 ms`).
- **Checklist & Kiểm chứng (`AC-12.1`, `AC-NFR.2`):**
  - [ ] Tìm kiếm chính xác cả khi nhập mã/từ khóa ngắn, gõ sai dấu/chính tả nhẹ hoặc mô tả ngữ nghĩa dài.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(ai,catalog): tích hợp thuật toán xếp hạng Hybrid Search và API gợi ý từ khóa nhanh F12
  ```

#### Ngày 13/01/2027 (Buổi 1) — `T25`: Giao diện gợi ý từ khóa Autocomplete theo thời gian thực khi gõ (`F12`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 1.5h | **Ưu tiên:** Thấp | **Mã SRS:** `FR-12.01`, `IF-01`, `NFR-P02`
- **Phạm vi kỹ thuật (`frontend/src/components/ai/HybridSearchBar.jsx`):**
  - Tích hợp debounce `200ms`, dropdown gợi ý tức thì khi gõ phím (hỗ trợ phím mũi tên Lên/Xuống/Enter/Escape), nút chuyển chế độ tìm kiếm (`Kết hợp Hybrid` / `Ngữ nghĩa AI` / `Từ khóa`).
- **Checklist & Kiểm chứng (`AC-12.1`):**
  - [ ] Dropdown gợi ý mượt, thao tác được hoàn toàn bằng bàn phím và chuột.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(frontend,ai): hoàn thành thanh tìm kiếm HybridSearchBar kèm autocomplete thời gian thực F12
  ```

#### Ngày 13/01/2027 (Buổi 2) — `T26`: Tích hợp AI Auto-Tagging tự động gợi ý thể loại và tags từ tên/mô tả sách (`F13`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 1.5h | **Ưu tiên:** Thấp | **Mã SRS:** `FR-13.01`, `IF-06`
- **Phạm vi kỹ thuật (`backend/.../ai/`):**
  - `POST /api/ai/books/auto-tag` (chỉ cho `LIBRARIAN`/`ADMIN`): nhận `title`, `author`, `description` cùng danh sách `categories` hiện có trong DB → gọi LLM (hoặc bộ phân loại từ khóa dự phòng khi không có API key) trả về `suggestedCategoryId`, `suggestedCategoryName` và mảng 3–6 `suggestedTags`.
- **Checklist & Kiểm chứng (`AC-13.1`):**
  - [ ] Gợi ý đúng danh mục có sẵn trong hệ thống và danh sách tags chuẩn hóa ngắn gọn.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(ai): hoàn thành API AI Auto-Tagging tự động gợi ý thể loại và từ khóa sách F13
  ```

#### Ngày 14/01/2027 (Buổi 1) — `T27`: UI cho Thủ thư/Admin chọn, chỉnh sửa và lưu nhanh thể loại/tags gợi ý (`F13`)
- **Trạng thái:** `Cần làm` | **Ước tính:** 1.5h | **Ưu tiên:** Thấp | **Mã SRS:** `FR-13.01`, `IF-02`
- **Phạm vi kỹ thuật (`frontend/src/pages/admin/ManageBooksPage.jsx`):**
  - Thêm nút **"Gợi ý Thể loại & Tags bằng AI"** ngay trên form Thêm/Sửa đầu sách: tự động chọn danh mục đề xuất và hiển thị các tag dưới dạng chips cho phép Thủ thư/Admin thêm/xóa/sửa trước khi bấm Lưu.
- **Checklist & Kiểm chứng (`AC-13.1`):**
  - [ ] Thủ thư/Admin bấm gợi ý AI → chỉnh sửa tag → lưu vào đầu sách và dùng các tag đó tìm kiếm lại được ngay trên `HybridSearchBar`.
- **Mẫu commit tiếng Việt:**
  ```text
  feat(frontend,admin): tích hợp giao diện gợi ý và chỉnh sửa nhanh AI Auto-Tagging trên form Quản lý sách F13
  ```

#### Ngày 14/01/2027 (Buổi 2) — `T11`: Kiểm thử tổng thể (ràng buộc tồn kho, quá hạn, AI fallback), sửa lỗi & tối ưu giao diện
- **Trạng thái:** `Cần làm` | **Ước tính:** 1.5h | **Ưu tiên:** Cao | **Mã SRS:** `SRS §7.2–7.3`, `AC-P.1`, `AC-S.1`, `AC-NFR.1–2`, `CX-11`
- **Phạm vi kỹ thuật (Toàn hệ thống & CI):**
  - Rà soát toàn bộ các ca nghiệm thu `AC-01.1` đến `AC-S.1` trong `SRS-SLMS-v1.2` mục 7.3.
  - Bật chạy đầy đủ bộ unit/integration tests trên pipeline `.github/workflows/ci.yml`.
  - Tinh chỉnh UI/UX, loading states, empty states và thông báo lỗi tiếng Việt đồng nhất trên mọi màn hình Độc giả (`360px`) & Admin (`1024px`).
- **Checklist & Kiểm chứng:**
  - [ ] Backend `gradlew test build` và Frontend `npm run build` đạt 100% không lỗi/warning.
  - [ ] Kiểm chứng đầy đủ phân quyền, chống XSS/sai MIME ảnh, chống âm kho và fallback khi ngắt AI.
- **Mẫu commit tiếng Việt:**
  ```text
  test(qa): hoàn thành kiểm thử nghiệm thu toàn hệ thống F01-F14 và tối ưu giao diện
  ```

#### Ngày 15/01/2027 — `T12`: Đóng gói triển khai Docker Compose ổn định, hoàn thiện `README.md` & bàn giao trên GitHub
- **Trạng thái:** `Cần làm` | **Ước tính:** 1.5h | **Ưu tiên:** Cao | **Mã SRS:** Bàn giao cuối kỳ
- **Phạm vi kỹ thuật (`deployments/`, `README.md`, `docs/`):**
  - Kiểm chứng chạy mới hoàn toàn `docker compose -f deployments/docker-compose.yml up -d --build` (MySQL 8.0 + Flyway + Seed data + MinIO bucket + Backend + Frontend).
  - Cập nhật hoàn chỉnh `README.md` (kiến trúc, danh sách 14 tính năng, ảnh chụp màn hình minh họa, tài khoản demo 3 vai trò `READER`/`LIBRARIAN`/`ADMIN`, hướng dẫn chạy Docker & Local), đối chiếu lần cuối ma trận truy vết Phụ lục A của `SRS-SLMS-v1.2`.
- **Checklist & Kiểm chứng:**
  - [ ] Toàn bộ 4 container khởi động khỏe mạnh, chạy trọn luồng demo từ A–Z.
  - [ ] Tài liệu `SRS`, `Excel kế hoạch`, `ARCHITECTURE.md`, `DAILY_WORK_PLAN.md` và `README.md` đồng bộ 100% trên GitHub `main`.
- **Mẫu commit tiếng Việt:**
  ```text
  docs(release): hoàn thiện đóng gói Docker Compose, README hướng dẫn cài đặt và hồ sơ bàn giao Smart Library
  ```
