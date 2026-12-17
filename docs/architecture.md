# Kiến trúc hệ thống Smart Library (Modular Monolith)

## 1. Tổng quan
Hệ thống được thiết kế theo mô hình **Modular Monolith**:
- **Backend (`backend/`)**: Ứng dụng Spring Boot 3.x duy nhất, tổ chức thành các module nghiệp vụ độc lập (`identity`, `catalog`, `circulation`, `ai`, `analytics`) và tầng dùng chung (`common`).
- **Frontend (`frontend/`)**: Ứng dụng React + Vite (SPA), giao tiếp với Backend qua REST API (`/api/**`).

## 2. Phân rã Module Backend
- `common`: Cấu hình Security, JWT, MinIO, CORS, Exception Handler toàn cục, `ApiResponse<T>` wrapper, tiện ích chung.
- `identity` (F01): Đăng ký, đăng nhập JWT, phân quyền `READER` / `ADMIN` (Thủ thư), quản lý hồ sơ.
- `catalog` (F02, F08): Quản lý danh mục, đầu sách, upload ảnh bìa lên MinIO, đánh giá & nhận xét (1–5 sao).
- `circulation` (F03, F09, F10, F14): Mượn/trả sách, kiểm tra tồn kho, đặt trước theo hàng đợi FIFO, tự gia hạn, tính phạt quá hạn.
- `ai` (F04, F05, F06, F11, F12, F13): Semantic/Hybrid Search, tóm tắt sách có cache (`SummaryCache`), gợi ý sách, RAG Chatbot, Auto-Tagging.
- `analytics` (F07): Thống kê lượt mượn/trả và danh sách phiếu sắp/quá hạn cho Admin.

## 3. Luồng xử lý AI
1. **Indexing / Embedding**: Khi thêm hoặc cập nhật sách, module `ai` tạo vector embedding và lưu vào `book_embeddings`.
2. **Hybrid Search**: Kết hợp tìm kiếm từ khóa (SQL/Full-text) và độ tương đồng vector (Cosine Similarity).
3. **Summary Cache**: Kiểm tra `summary_cache` theo `book_id` trước khi gọi LLM; lưu kết quả để tái sử dụng.
4. **RAG Chatbot**: Truy xuất ngữ cảnh sách liên quan từ `book_embeddings` -> đưa vào prompt -> trả lời người dùng kèm trích dẫn sách.
