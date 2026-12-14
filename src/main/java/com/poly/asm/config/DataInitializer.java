package com.poly.asm.config;

import com.poly.asm.model.Book;
import com.poly.asm.model.Category;
import com.poly.asm.model.Role;
import com.poly.asm.model.User;
import com.poly.asm.repository.BookRepository;
import com.poly.asm.repository.CategoryRepository;
import com.poly.asm.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(UserRepository userRepository,
                                      CategoryRepository categoryRepository,
                                      BookRepository bookRepository) {
        return args -> {
            // 1. Tạo tài khoản mẫu
            if (userRepository.count() == 0) {
                User admin = new User(
                        "Quản trị viên",
                        "admin@mocthu.vn",
                        "Admin@123456",
                        "0901234567",
                        "Hà Nội",
                        Role.ROLE_ADMIN
                );

                User customer = new User(
                        "Hoàng Tiến Dũng",
                        "dunght@gmail.com",
                        "User@123456",
                        "0987654321",
                        "Hà Nội",
                        Role.ROLE_USER
                );

                userRepository.saveAll(List.of(admin, customer));
            }

            // 2. Tạo thể loại sách mẫu
            if (categoryRepository.count() == 0) {
                Category it = categoryRepository.save(new Category("Công nghệ thông tin", "Sách lập trình, AI, kiểm thử, khoa học máy tính"));
                Category econ = categoryRepository.save(new Category("Kinh tế & Quản trị", "Sách quản trị kinh doanh, tài chính, khởi nghiệp"));
                Category lit = categoryRepository.save(new Category("Văn học & Nghệ thuật", "Tiểu thuyết, truyện ngắn, tác phẩm nghệ thuật"));

                // 3. Tạo sách mẫu
                if (bookRepository.count() == 0) {
                    Book b1 = new Book(
                            "Kiểm thử phần mềm tự động với Selenium",
                            "Nguyễn Văn A",
                            150000.0,
                            50,
                            "Tài liệu hướng dẫn thực hành Selenium WebDriver toàn diện từ cơ bản đến nâng cao.",
                            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400",
                            it
                    );

                    Book b2 = new Book(
                            "Lập trình Java căn bản & Spring Boot",
                            "Trần Thị B",
                            180000.0,
                            30,
                            "Giáo trình phát triển ứng dụng Java Web với Spring Framework hiện đại.",
                            "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?w=400",
                            it
                    );

                    Book b3 = new Book(
                            "Đắc Nhân Tâm",
                            "Dale Carnegie",
                            95000.0,
                            100,
                            "Nghệ thuật ứng xử và kết nối trong cuộc sống và sự nghiệp.",
                            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400",
                            lit
                    );

                    Book b4 = new Book(
                            "Khởi Nghiệp Tinh Gọn (The Lean Startup)",
                            "Eric Ries",
                            135000.0,
                            40,
                            "Mô hình khởi nghiệp đổi mới sáng tạo thúc đẩy tăng trưởng bền vững.",
                            "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400",
                            econ
                    );

                    bookRepository.saveAll(List.of(b1, b2, b3, b4));
                }
            }
        };
    }
}
