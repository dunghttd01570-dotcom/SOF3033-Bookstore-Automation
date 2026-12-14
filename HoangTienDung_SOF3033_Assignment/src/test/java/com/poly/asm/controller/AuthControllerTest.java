package com.poly.asm.controller;

import com.poly.asm.model.Role;
import com.poly.asm.model.User;
import com.poly.asm.service.UserService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthController.class)
@DisplayName("Kiểm thử Controller Xác thực - AuthControllerTest")
public class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserService userService;

    @Test
    @DisplayName("TC_CTRL_AUTH_01: Hiển thị form đăng nhập với view login")
    void testShowLoginForm() throws Exception {
        mockMvc.perform(get("/login"))
                .andExpect(status().isOk())
                .andExpect(view().name("login"))
                .andExpect(model().attributeExists("loginDto"));
    }

    @Test
    @DisplayName("TC_CTRL_AUTH_02: Đăng nhập thành công với quyền ADMIN chuyển hướng đến /admin/books")
    void testProcessLogin_AdminRole_RedirectsToAdmin() throws Exception {
        User adminUser = new User("Admin", "admin@mocthu.vn", "Pass123", "0900", "HN", Role.ROLE_ADMIN);
        when(userService.login("admin@mocthu.vn", "Pass123")).thenReturn(Optional.of(adminUser));

        mockMvc.perform(post("/login")
                        .param("email", "admin@mocthu.vn")
                        .param("password", "Pass123"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/admin/books"));
    }

    @Test
    @DisplayName("TC_CTRL_AUTH_03: Đăng nhập thành công với quyền USER chuyển hướng đến trang chủ")
    void testProcessLogin_UserRole_RedirectsToHome() throws Exception {
        User regularUser = new User("User", "user@mocthu.vn", "Pass123", "0900", "HN", Role.ROLE_USER);
        when(userService.login("user@mocthu.vn", "Pass123")).thenReturn(Optional.of(regularUser));

        mockMvc.perform(post("/login")
                        .param("email", "user@mocthu.vn")
                        .param("password", "Pass123"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/"));
    }

    @Test
    @DisplayName("TC_CTRL_AUTH_04: Đăng nhập thất bại khi sai thông tin trả về lỗi")
    void testProcessLogin_InvalidCredentials_ShowsError() throws Exception {
        when(userService.login("wrong@mocthu.vn", "Pass123")).thenReturn(Optional.empty());

        mockMvc.perform(post("/login")
                        .param("email", "wrong@mocthu.vn")
                        .param("password", "Pass123"))
                .andExpect(status().isOk())
                .andExpect(view().name("login"))
                .andExpect(model().attributeExists("errorMessage"));
    }

    @Test
    @DisplayName("TC_CTRL_AUTH_05: Đăng nhập thất bại khi để trống trường bắt buộc")
    void testProcessLogin_EmptyFields_ValidationFails() throws Exception {
        mockMvc.perform(post("/login")
                        .param("email", "")
                        .param("password", ""))
                .andExpect(status().isOk())
                .andExpect(view().name("login"))
                .andExpect(model().hasErrors());
    }

    @Test
    @DisplayName("TC_CTRL_AUTH_06: Hiển thị form đăng ký với view register")
    void testShowRegisterForm() throws Exception {
        mockMvc.perform(get("/register"))
                .andExpect(status().isOk())
                .andExpect(view().name("register"))
                .andExpect(model().attributeExists("registerDto"));
    }

    @Test
    @DisplayName("TC_CTRL_AUTH_07: Đăng ký thành công chuyển về trang đăng nhập với thông báo")
    void testProcessRegister_Success() throws Exception {
        User user = new User("Dung", "dung@gmail.com", "123456", "0900", "HN", Role.ROLE_USER);
        when(userService.register(any())).thenReturn(user);

        mockMvc.perform(post("/register")
                        .param("fullName", "Hoàng Tiến Dũng")
                        .param("email", "dung@gmail.com")
                        .param("password", "123456")
                        .param("confirmPassword", "123456")
                        .param("phone", "0987654321")
                        .param("address", "Hà Nội"))
                .andExpect(status().isOk())
                .andExpect(view().name("login"))
                .andExpect(model().attributeExists("successMessage"));
    }

    @Test
    @DisplayName("TC_CTRL_AUTH_08: Đăng ký thất bại khi email đã tồn tại")
    void testProcessRegister_DuplicateEmail_ShowsError() throws Exception {
        when(userService.register(any())).thenThrow(new IllegalArgumentException("Email đã được đăng ký trong hệ thống"));

        mockMvc.perform(post("/register")
                        .param("fullName", "Hoàng Tiến Dũng")
                        .param("email", "duplicate@gmail.com")
                        .param("password", "123456")
                        .param("confirmPassword", "123456"))
                .andExpect(status().isOk())
                .andExpect(view().name("register"))
                .andExpect(model().attributeExists("errorMessage"));
    }

    @Test
    @DisplayName("TC_CTRL_AUTH_09: Đăng xuất huỷ session và chuyển hướng về /login?logout")
    void testLogout() throws Exception {
        mockMvc.perform(get("/logout"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/login?logout"));
    }
}
