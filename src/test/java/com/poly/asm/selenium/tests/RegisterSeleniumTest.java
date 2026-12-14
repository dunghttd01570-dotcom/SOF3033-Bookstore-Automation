package com.poly.asm.selenium.tests;

import com.aventstack.extentreports.Status;
import com.poly.asm.selenium.base.BaseTest;
import com.poly.asm.selenium.pages.StorefrontPage;
import org.testng.Assert;
import org.testng.annotations.Test;

public class RegisterSeleniumTest extends BaseTest {

    @Test(groups = {"smoke", "regression"}, priority = 1, description = "Kiểm thử đăng ký tài khoản khách hàng mới thành công")
    public void testRegister_Successful() {
        test = extent.createTest("TC_SEL_REG_01: Đăng ký tài khoản mới thành công trên Web Bán Sách (Smoke Test)");
        test.log(Status.INFO, "Mở trang chủ Bookstore: " + BASE_URL);

        StorefrontPage storefront = new StorefrontPage(driver);
        storefront.open(BASE_URL);

        String uniqueEmail = "khachhang_" + System.currentTimeMillis() + "@gmail.com";
        test.log(Status.INFO, "Nhập thông tin đăng ký với email: " + uniqueEmail);

        storefront.register(
                "Hoàng Tiến Dũng",
                uniqueEmail,
                "Password@123",
                "0987654321"
        );

        test.log(Status.INFO, "Xác minh tài khoản đăng ký thành công và đã tự động đăng nhập");
        Assert.assertTrue(storefront.isUserLoggedIn(), "Sau khi đăng ký thành công, phải hiển thị nút Đăng xuất trên thanh điều hướng");
    }

    @Test(groups = {"regression"}, priority = 2, description = "Kiểm thử đăng ký thất bại khi để trống các trường bắt buộc")
    public void testRegister_EmptyFields_ValidationFails() {
        test = extent.createTest("TC_SEL_REG_02: Đăng ký thất bại khi để trống form");
        test.log(Status.INFO, "Mở modal Đăng ký và nhấn Submit khi chưa nhập thông tin");

        StorefrontPage storefront = new StorefrontPage(driver);
        storefront.open(BASE_URL);
        storefront.register("", "", "", "");

        Assert.assertTrue(storefront.isAuthErrorDisplayed() || !storefront.isUserLoggedIn(),
                "Hệ thống phải chặn submit và hiển thị cảnh báo lỗi hoặc không cho đăng nhập");
    }

    @Test(groups = {"regression"}, priority = 3, description = "Kiểm thử đăng ký thất bại khi email đã tồn tại")
    public void testRegister_DuplicateEmail_ShowsError() {
        test = extent.createTest("TC_SEL_REG_03: Đăng ký thất bại khi trùng email khách hàng đã có");
        test.log(Status.INFO, "Đăng ký với email có sẵn trong CSDL: khachhang@bookstore.vn");

        StorefrontPage storefront = new StorefrontPage(driver);
        storefront.open(BASE_URL);
        storefront.register(
                "Khách Hàng Trùng",
                "khachhang@bookstore.vn",
                "Customer@123",
                "0911223344"
        );

        String errorText = storefront.getAuthErrorText();
        test.log(Status.INFO, "Thông báo lỗi ghi nhận: " + errorText);
        Assert.assertTrue(storefront.isAuthErrorDisplayed() || errorText.toLowerCase().contains("sử dụng") || errorText.toLowerCase().contains("tồn tại") || errorText.toLowerCase().contains("email"),
                "Hệ thống phải cảnh báo email đã được sử dụng");
    }
}
