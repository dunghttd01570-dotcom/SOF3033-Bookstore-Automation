package com.poly.asm.selenium.tests;

import com.aventstack.extentreports.Status;
import com.poly.asm.selenium.base.BaseTest;
import com.poly.asm.selenium.pages.LoginPage;
import com.poly.asm.selenium.pages.RegisterPage;
import org.testng.Assert;
import org.testng.annotations.Test;

public class RegisterSeleniumTest extends BaseTest {

    @Test(groups = {"smoke", "regression"}, priority = 1, description = "Kiểm thử đăng ký tài khoản thành công")
    public void testRegister_Successful() {
        test = extent.createTest("TC_SEL_REG_01: Đăng ký tài khoản mới thành công (Smoke Test)");
        test.log(Status.INFO, "Mở trang đăng ký");

        RegisterPage registerPage = new RegisterPage(driver);
        registerPage.open(BASE_URL);

        String randomEmail = "user_" + System.currentTimeMillis() + "@gmail.com";
        test.log(Status.INFO, "Nhập thông tin người dùng với email: " + randomEmail);

        registerPage.register(
                "Nguyễn Văn Test",
                randomEmail,
                "Pass123456",
                "Pass123456",
                "0912345678",
                "Hà Nội"
        );

        LoginPage loginPage = new LoginPage(driver);
        test.log(Status.INFO, "Xác minh thông báo thành công và chuyển hướng về trang đăng nhập");

        Assert.assertTrue(loginPage.isSuccessAlertDisplayed(), "Phải hiển thị thông báo đăng ký thành công");
    }

    @Test(groups = {"regression"}, priority = 2, description = "Kiểm thử đăng ký thất bại khi để trống các trường bắt buộc")
    public void testRegister_EmptyFields_ShowsValidationErrors() {
        test = extent.createTest("TC_SEL_REG_02: Đăng ký thất bại khi để trống form");
        test.log(Status.INFO, "Mở trang đăng ký và bấm Submit mà không nhập dữ liệu");

        RegisterPage registerPage = new RegisterPage(driver);
        registerPage.open(BASE_URL);
        registerPage.register("", "", "", "", "", "");

        Assert.assertTrue(registerPage.isFullNameErrorDisplayed(), "Phải hiển thị lỗi trường họ tên");
        Assert.assertTrue(registerPage.isEmailErrorDisplayed(), "Phải hiển thị lỗi trường email");
        Assert.assertTrue(registerPage.isPasswordErrorDisplayed(), "Phải hiển thị lỗi trường mật khẩu");
    }

    @Test(groups = {"regression"}, priority = 3, description = "Kiểm thử đăng ký thất bại khi mật khẩu xác nhận không khớp")
    public void testRegister_PasswordMismatch_ShowsError() {
        test = extent.createTest("TC_SEL_REG_03: Đăng ký thất bại khi mật khẩu xác nhận không khớp");
        test.log(Status.INFO, "Nhập mật khẩu và mật khẩu xác nhận khác nhau");

        RegisterPage registerPage = new RegisterPage(driver);
        registerPage.open(BASE_URL);

        registerPage.register(
                "Trần Văn B",
                "mismatch_" + System.currentTimeMillis() + "@gmail.com",
                "Password123",
                "DifferentPassword456",
                "0987654321",
                "Hồ Chí Minh"
        );

        Assert.assertTrue(registerPage.isAlertErrorDisplayed(), "Phải hiển thị thông báo lỗi mật khẩu không khớp");
        Assert.assertTrue(registerPage.getAlertErrorText().contains("không khớp"), "Nội dung lỗi phải báo mật khẩu không khớp");
    }

    @Test(groups = {"regression"}, priority = 4, description = "Kiểm thử đăng ký thất bại khi email đã tồn tại")
    public void testRegister_DuplicateEmail_ShowsError() {
        test = extent.createTest("TC_SEL_REG_04: Đăng ký thất bại khi trùng email đã có");
        test.log(Status.INFO, "Nhập email admin đã có trong CSDL: admin@mocthu.vn");

        RegisterPage registerPage = new RegisterPage(driver);
        registerPage.open(BASE_URL);

        registerPage.register(
                "Người dùng Trùng",
                "admin@mocthu.vn",
                "Pass123456",
                "Pass123456",
                "0911223344",
                "Đà Nẵng"
        );

        Assert.assertTrue(registerPage.isAlertErrorDisplayed(), "Phải hiển thị thông báo lỗi trùng email");
        Assert.assertTrue(registerPage.getAlertErrorText().contains("đã được đăng ký"), "Thông báo phải chứa thông tin email đã tồn tại");
    }
}
