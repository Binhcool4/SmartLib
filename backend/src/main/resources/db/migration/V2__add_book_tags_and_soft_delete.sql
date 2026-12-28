-- V2: Bo sung tags, co xoa mem (active) cho books va co kiem duyet (visible) cho reviews

ALTER TABLE books
    ADD COLUMN tags VARCHAR(500) NULL AFTER description,
    ADD COLUMN active BOOLEAN NOT NULL DEFAULT TRUE AFTER tags;

ALTER TABLE reviews
    ADD COLUMN visible BOOLEAN NOT NULL DEFAULT TRUE AFTER comment;
