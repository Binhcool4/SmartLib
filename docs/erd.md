# Sơ đồ ERD - Smart Library

```mermaid
erDiagram
    USERS ||--o{ LOANS : borrows
    USERS ||--o{ RESERVATIONS : reserves
    USERS ||--o{ REVIEWS : writes
    CATEGORIES ||--o{ BOOKS : contains
    BOOKS ||--o{ LOANS : "lent in"
    BOOKS ||--o{ RESERVATIONS : "reserved in"
    BOOKS ||--o{ REVIEWS : receives
    BOOKS ||--o| BOOK_EMBEDDINGS : "has vector"
    BOOKS ||--o| SUMMARY_CACHE : "has summary"
    LOANS ||--o| FINES : "incurs"

    USERS {
        bigint id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar role
        boolean active
        datetime created_at
    }
    CATEGORIES {
        bigint id PK
        varchar name UK
        varchar description
    }
    BOOKS {
        bigint id PK
        varchar title
        varchar author
        varchar isbn UK
        bigint category_id FK
        int total_copies
        int available_copies
        varchar cover_url
        text description
        datetime created_at
    }
    LOANS {
        bigint id PK
        bigint user_id FK
        bigint book_id FK
        datetime borrowed_at
        datetime due_at
        datetime returned_at
        int renew_count
        varchar status
    }
    RESERVATIONS {
        bigint id PK
        bigint user_id FK
        bigint book_id FK
        int queue_position
        varchar status
        datetime created_at
    }
    FINES {
        bigint id PK
        bigint loan_id FK
        decimal amount
        boolean paid
        datetime created_at
    }
    REVIEWS {
        bigint id PK
        bigint user_id FK
        bigint book_id FK
        int rating
        text comment
        datetime created_at
    }
    BOOK_EMBEDDINGS {
        bigint id PK
        bigint book_id FK
        longtext embedding_json
        datetime updated_at
    }
    SUMMARY_CACHE {
        bigint id PK
        bigint book_id FK
        longtext summary_text
        datetime updated_at
    }
```
