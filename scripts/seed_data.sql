-- Seed data mẫu cho Smart Library
-- Lưu ý: Password hash bên dưới là ví dụ BCrypt cho '123456'

INSERT INTO users (email, password_hash, full_name, role, active)
VALUES
  ('admin@smartlib.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoO5r5W6k6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6', 'Thủ thư Admin', 'ADMIN', TRUE),
  ('reader1@smartlib.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoO5r5W6k6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6', 'Nguyễn Văn Đọc', 'READER', TRUE);

INSERT INTO categories (name, description)
VALUES
  ('Công nghệ thông tin', 'Sách lập trình, AI, kiến trúc phần mềm'),
  ('Khoa học dữ liệu', 'Machine Learning, thống kê và phân tích dữ liệu'),
  ('Văn học', 'Tiểu thuyết, truyện ngắn kinh điển');

INSERT INTO books (title, author, isbn, category_id, total_copies, available_copies, description)
VALUES
  ('Clean Code', 'Robert C. Martin', '9780132350884', 1, 5, 5, 'Cẩm nang viết mã nguồn sạch cho kỹ sư phần mềm.'),
  ('Designing Data-Intensive Applications', 'Martin Kleppmann', '9781449373320', 1, 3, 3, 'Kiến trúc hệ thống dữ liệu phân tán hiện đại.');
