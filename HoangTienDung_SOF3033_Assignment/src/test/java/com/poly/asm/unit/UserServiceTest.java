package com.poly.asm.unit;

import com.poly.asm.dto.RegisterDto;
import com.poly.asm.model.Role;
import com.poly.asm.model.User;
import com.poly.asm.repository.UserRepository;
import com.poly.asm.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Kiểm thử nghiệp vụ người dùng - UserServiceTest")
public class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    private RegisterDto validRegisterDto;
    private User mockUser;

    @BeforeEach
    void setUp() {
        validRegisterDto = new RegisterDto(
                "Hoàng Tiến Dũng",
                "dunght@poly.edu.vn",
                "Password123",
                "Password123",
                "0987654321",
                "Hà Nội"
        );

        mockUser = new User(
                "Hoàng Tiến Dũng",
                "dunght@poly.edu.vn",
                "Password123",
                "0987654321",
                "Hà Nội",
                Role.ROLE_USER
        );
        mockUser.setId(1L);
    }

    @Test
    @DisplayName("TC_AUTH_01: Đăng ký tài khoản thành công khi dữ liệu hợp lệ")
    void testRegister_Success() {
        when(userRepository.existsByEmail(validRegisterDto.getEmail())).thenReturn(false);
        when(userRepository.save(any(User.class))).thenReturn(mockUser);

        User createdUser = userService.register(validRegisterDto);

        assertNotNull(createdUser);
        assertEquals("dunght@poly.edu.vn", createdUser.getEmail());
        assertEquals(Role.ROLE_USER, createdUser.getRole());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("TC_AUTH_02: Đăng ký thất bại khi email đã tồn tại")
    void testRegister_DuplicateEmail_ThrowsException() {
        when(userRepository.existsByEmail(validRegisterDto.getEmail())).thenReturn(true);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            userService.register(validRegisterDto);
        });

        assertEquals("Email đã được đăng ký trong hệ thống", exception.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("TC_AUTH_03: Đăng ký thất bại khi mật khẩu xác nhận không khớp")
    void testRegister_PasswordMismatch_ThrowsException() {
        validRegisterDto.setConfirmPassword("MismatchPass456");
        when(userRepository.existsByEmail(validRegisterDto.getEmail())).thenReturn(false);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            userService.register(validRegisterDto);
        });

        assertEquals("Mật khẩu xác nhận không khớp", exception.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("TC_AUTH_04: Đăng ký thất bại khi DTO rỗng (null)")
    void testRegister_NullDto_ThrowsException() {
        assertThrows(IllegalArgumentException.class, () -> {
            userService.register(null);
        });
    }

    @Test
    @DisplayName("TC_AUTH_05: Đăng nhập thành công với email và mật khẩu chính xác")
    void testLogin_Success() {
        when(userRepository.findByEmail("dunght@poly.edu.vn")).thenReturn(Optional.of(mockUser));

        Optional<User> loggedInUser = userService.login("dunght@poly.edu.vn", "Password123");

        assertTrue(loggedInUser.isPresent());
        assertEquals("dunght@poly.edu.vn", loggedInUser.get().getEmail());
    }

    @Test
    @DisplayName("TC_AUTH_06: Đăng nhập thất bại khi sai mật khẩu")
    void testLogin_WrongPassword_ReturnsEmpty() {
        when(userRepository.findByEmail("dunght@poly.edu.vn")).thenReturn(Optional.of(mockUser));

        Optional<User> loggedInUser = userService.login("dunght@poly.edu.vn", "SaiMatKhau");

        assertTrue(loggedInUser.isEmpty());
    }

    @Test
    @DisplayName("TC_AUTH_07: Đăng nhập thất bại khi email không tồn tại")
    void testLogin_EmailNotFound_ReturnsEmpty() {
        when(userRepository.findByEmail("notfound@poly.edu.vn")).thenReturn(Optional.empty());

        Optional<User> loggedInUser = userService.login("notfound@poly.edu.vn", "Password123");

        assertTrue(loggedInUser.isEmpty());
    }

    @Test
    @DisplayName("TC_AUTH_08: Đăng nhập thất bại khi truyền email hoặc mật khẩu rỗng")
    void testLogin_BlankCredentials_ReturnsEmpty() {
        assertTrue(userService.login("", "Password123").isEmpty());
        assertTrue(userService.login("dunght@poly.edu.vn", "").isEmpty());
        assertTrue(userService.login(null, "Password123").isEmpty());
    }
}
