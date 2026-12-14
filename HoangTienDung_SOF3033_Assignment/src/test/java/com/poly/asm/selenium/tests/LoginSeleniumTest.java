package com.poly.asm.selenium.tests;

import com.aventstack.extentreports.Status;
import com.poly.asm.selenium.base.BaseTest;
import com.poly.asm.selenium.pages.HomePage;
import com.poly.asm.selenium.pages.LoginPage;
import org.testng.Assert;
import org.testng.annotations.Test;

public class LoginSeleniumTest extends BaseTest {

    @Test(groups = {"smoke", "regression"}, priority = 1, description = "Kiểm thử đăng nhập thành công với tài khoản Quản trị viên (Admin)")
    public void testLogin_AdminSuccess() {
        test = extent.createTest("TC_SEL_LOG_01: Đăng nhập quyền Admin thành công (Smoke Test)");
        test.log(Status.INFO, "Mở trang đăng nhập");

        LoginPage loginPage = new LoginPage(driver);
        loginPage.open(BASE_URL);

        test.log(Status.INFO, "Nhập tài khoản Admin: admin@mocthu.vn");
        loginPage.login("admin@mocthu.vn", "Admin@123456");

        test.log(Status.INFO, "Kiểm tra chuyển hướng vào trang quản trị /admin/books");
        Assert.assertTrue(driver.getCurrentUrl().contains("/admin/books"), "Admin đăng nhập thành công phải vào trang quản trị sách");
    }

    @Test(groups = {"smoke", "regression"}, priority = 2, description = "Kiểm thử đăng nhập thành công với tài khoản Khách hàng (User)")
    public void testLogin_UserSuccess() {
        test = extent.createTest("TC_SEL_LOG_02: Đăng nhập quyền User thành công (Smoke Test)");
        test.log(Status.INFO, "Mở trang đăng nhập");

        LoginPage loginPage = new LoginPage(driver);
        loginPage.open(BASE_URL);

        test.log(Status.INFO, "Nhập tài khoản User: dunght@gmail.com");
        loginPage.login("dunght@gmail.com", "User@123456");

        HomePage homePage = new HomePage(driver);
        test.log(Status.INFO, "Kiểm tra hiển thị lời chào tên người dùng trên trang chủ");
        Assert.assertTrue(homePage.isUserLoggedIn(), "Phải hiển thị tên người dùng đã đăng nhập trên Navbar");
        Assert.assertTrue(homePage.getUserGreetingText().contains("Hoàng Tiến Dũng"), "Tên hiển thị phải đúng với user");
    }

    @Test(groups = {"regression"}, priority = 3, description = "Kiểm thử đăng nhập thất bại khi sai mật khẩu")
    public void testLogin_WrongPassword_ShowsError() {
        test = extent.createTest("TC_SEL_LOG_03: Đăng nhập thất bại khi nhập sai mật khẩu");
        test.log(Status.INFO, "Nhập đúng email nhưng sai mật khẩu");

        LoginPage loginPage = new LoginPage(driver);
        loginPage.open(BASE_URL);
        loginPage.login("admin@mocthu.vn", "MatKhauSaiHoanToan");

        Assert.assertTrue(loginPage.isErrorAlertDisplayed(), "Phải hiển thị alert cảnh báo lỗi");
        Assert.assertTrue(loginPage.getErrorMessage().contains("không chính xác"), "Thông báo phải cảnh báo sai mật khẩu");
    }

    @Test(groups = {"regression"}, priority = 4, description = "Kiểm thử đăng nhập thất bại khi để trống email và mật khẩu")
    public void testLogin_EmptyCredentials_ShowsValidationError() {
        test = extent.createTest("TC_SEL_LOG_04: Đăng nhập thất bại khi để trống form");
        test.log(Status.INFO, "Bấm Đăng nhập khi không điền gì");

        LoginPage loginPage = new LoginPage(driver);
        loginPage.open(BASE_URL);
        loginPage.login("", "");

        Assert.assertFalse(loginPage.getEmailErrorText().isEmpty(), "Phải hiển thị lỗi trường email rỗng");
        Assert.assertFalse(loginPage.getPasswordErrorText().isEmpty(), "Phải hiển thị lỗi trường mật khẩu rỗng");
    }
}
