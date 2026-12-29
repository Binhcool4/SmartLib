package com.smartlibrary.common.config;

import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.entity.Category;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.catalog.repository.CategoryRepository;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final BookRepository bookRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${app.seed.admin-email:admin@smartlib.local}")
    private String adminEmail;

    @Value("${app.seed.admin-password:Admin@123}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!seedEnabled) {
            return;
        }

        if (userRepository.countByRoleAndActiveTrue("ADMIN") == 0) {
            if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
                userRepository.save(User.builder()
                        .email(adminEmail.trim().toLowerCase())
                        .fullName("Thủ thư Quản trị")
                        .passwordHash(passwordEncoder.encode(adminPassword))
                        .role("ADMIN")
                        .active(true)
                        .build());
                log.info("Da khoi tao tai khoan ADMIN mac dinh: {}", adminEmail);
            }
        }

        if (!userRepository.existsByEmailIgnoreCase("librarian@smartlib.local")) {
            userRepository.save(User.builder()
                    .email("librarian@smartlib.local")
                    .fullName("Lê Thị Thủ Thư")
                    .passwordHash(passwordEncoder.encode("Librarian@123"))
                    .role("LIBRARIAN")
                    .active(true)
                    .build());
            log.info("Da khoi tao tai khoan LIBRARIAN mac dinh: librarian@smartlib.local");
        }

        if (!userRepository.existsByEmailIgnoreCase("reader@smartlib.local")) {
            userRepository.save(User.builder()
                    .email("reader@smartlib.local")
                    .fullName("Nguyễn Minh Đọc")
                    .passwordHash(passwordEncoder.encode("Reader@123"))
                    .role("READER")
                    .active(true)
                    .build());
        }

        if (categoryRepository.count() == 0) {
            Category it = categoryRepository.save(Category.builder()
                    .name("Công nghệ thông tin")
                    .description("Lập trình, kiến trúc phần mềm, mạng máy tính và an toàn thông tin")
                    .build());
            Category ds = categoryRepository.save(Category.builder()
                    .name("Khoa học dữ liệu & AI")
                    .description("Trí tuệ nhân tạo, học máy, xử lý ngôn ngữ tự nhiên và thống kê")
                    .build());
            Category lit = categoryRepository.save(Category.builder()
                    .name("Văn học")
                    .description("Tiểu thuyết, truyện ngắn Việt Nam và kinh điển thế giới")
                    .build());
            Category econ = categoryRepository.save(Category.builder()
                    .name("Kinh tế & Quản trị")
                    .description("Quản trị dự án, khởi nghiệp, tài chính và tư duy chiến lược")
                    .build());
            Category psych = categoryRepository.save(Category.builder()
                    .name("Tâm lý & Kỹ năng")
                    .description("Kỹ năng học tập, tư duy phản biện, giao tiếp và phát triển bản thân")
                    .build());
            Category sci = categoryRepository.save(Category.builder()
                    .name("Khoa học phổ thông")
                    .description("Vật lý, thiên văn học, lịch sử khoa học và tự nhiên")
                    .build());

            if (bookRepository.count() == 0) {
                bookRepository.saveAll(List.of(
                        Book.builder()
                                .title("Clean Code — Mã sạch")
                                .author("Robert C. Martin")
                                .isbn("9780132350884")
                                .category(it)
                                .totalCopies(6).availableCopies(4)
                                .description("Cẩm nang thực hành viết mã nguồn dễ đọc, dễ bảo trì và tái cấu trúc hệ thống phần mềm chuyên nghiệp.")
                                .tags("lap trinh,clean code,kien truc,refactoring")
                                .active(true).build(),
                        Book.builder()
                                .title("Designing Data-Intensive Applications")
                                .author("Martin Kleppmann")
                                .isbn("9781449373320")
                                .category(it)
                                .totalCopies(4).availableCopies(2)
                                .description("Nguyên lý thiết kế cơ sở dữ liệu phân tán, độ tin cậy, khả năng mở rộng và nhất quán dữ liệu.")
                                .tags("distributed systems,database,backend,architecture")
                                .active(true).build(),
                        Book.builder()
                                .title("Spring in Action (6th Edition)")
                                .author("Craig Walls")
                                .isbn("9781617297571")
                                .category(it)
                                .totalCopies(5).availableCopies(5)
                                .description("Hướng dẫn xây dựng ứng dụng web REST API và bảo mật bằng Spring Boot và Spring Security hiện đại.")
                                .tags("java,spring boot,rest api,security")
                                .active(true).build(),
                        Book.builder()
                                .title("Hands-On Machine Learning")
                                .author("Aurélien Géron")
                                .isbn("9781098125974")
                                .category(ds)
                                .totalCopies(3).availableCopies(0)
                                .description("Tiếp cận thực tế các thuật toán học máy và mạng nơ-ron sâu từ cơ bản đến triển khai.")
                                .tags("machine learning,deep learning,python,ai")
                                .active(true).build(),
                        Book.builder()
                                .title("Trí tuệ nhân tạo & Ứng dụng RAG")
                                .author("Phạm Quốc Khánh")
                                .isbn("9786041199201")
                                .category(ds)
                                .totalCopies(4).availableCopies(3)
                                .description("Tổng quan về mô hình ngôn ngữ lớn (LLM), vector embedding và kỹ thuật truy xuất tăng cường sinh câu trả lời.")
                                .tags("llm,rag,embedding,tri tue nhan tao")
                                .active(true).build(),
                        Book.builder()
                                .title("Tư duy nhanh và chậm")
                                .author("Daniel Kahneman")
                                .isbn("9786049889127")
                                .category(psych)
                                .totalCopies(6).availableCopies(6)
                                .description("Phân tích hai hệ thống tư duy của con người và cách các thiên lệch nhận thức ảnh hưởng đến quyết định.")
                                .tags("tam ly,tu duy,ra quyet dinh,kinh dien")
                                .active(true).build(),
                        Book.builder()
                                .title("Đắc nhân tâm")
                                .author("Dale Carnegie")
                                .isbn("9786043451023")
                                .category(psych)
                                .totalCopies(5).availableCopies(3)
                                .description("Nghệ thuật giao tiếp, lắng nghe và xây dựng mối quan hệ bền vững trong công việc và cuộc sống.")
                                .tags("giao tiep,ky nang mem,phat trien ban than")
                                .active(true).build(),
                        Book.builder()
                                .title("Lược sử thời gian")
                                .author("Stephen Hawking")
                                .isbn("9786041152014")
                                .category(sci)
                                .totalCopies(3).availableCopies(1)
                                .description("Hành trình khám phá vũ trụ, hố đen, vụ nổ lớn Big Bang và bản chất của không-thời gian.")
                                .tags("vat ly,vu tru,thien van,khoa hoc")
                                .active(true).build(),
                        Book.builder()
                                .title("Số đỏ")
                                .author("Vũ Trọng Phụng")
                                .isbn("9786041098213")
                                .category(lit)
                                .totalCopies(4).availableCopies(4)
                                .description("Kiệt tác tiểu thuyết trào phúng Việt Nam phản ánh sắc nét xã hội thành thị đầu thế kỷ XX.")
                                .tags("van hoc viet nam,tieu thuyet,trao phung")
                                .active(true).build(),
                        Book.builder()
                                .title("Nhà giả kim")
                                .author("Paulo Coelho")
                                .isbn("9786041123458")
                                .category(lit)
                                .totalCopies(5).availableCopies(2)
                                .description("Câu chuyện đầy cảm hứng về hành trình theo đuổi ước mơ và lắng nghe tiếng nói của trái tim.")
                                .tags("tieu thuyet,truyen cam hung,van hoc the gioi")
                                .active(true).build(),
                        Book.builder()
                                .title("Quản trị dự án phần mềm hiện đại")
                                .author("Trần Minh Hải")
                                .isbn("9786042231109")
                                .category(econ)
                                .totalCopies(3).availableCopies(3)
                                .description("Áp dụng Agile/Scrum, kiểm soát rủi ro và lập kế hoạch tài nguyên hiệu quả cho nhóm phát triển.")
                                .tags("quan tri du an,agile,scrum,phan mem")
                                .active(true).build(),
                        Book.builder()
                                .title("Khởi nghiệp tinh gọn (The Lean Startup)")
                                .author("Eric Ries")
                                .isbn("9786041187658")
                                .category(econ)
                                .totalCopies(4).availableCopies(4)
                                .description("Phương pháp xây dựng MVP nhanh chóng, kiểm chứng giả thuyết sản phẩm và cải tiến liên tục.")
                                .tags("startup,mvp,kinh te,quan tri")
                                .active(true).build()
                ));
                log.info("Da khoi tao 6 danh muc va 12 dau sach mau cho Smart Library");
            }
        }
    }
}
