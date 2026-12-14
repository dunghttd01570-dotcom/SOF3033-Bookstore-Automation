package com.poly.asm.selenium.tests;

import com.aventstack.extentreports.Status;
import com.poly.asm.selenium.base.BaseTest;
import com.poly.asm.selenium.pages.StorefrontPage;
import org.testng.Assert;
import org.testng.annotations.Test;

public class LoginSeleniumTest extends BaseTest {

    @Test(groups = {"smoke", "regression"}, priority = 1, description = "Kiểm thử đăng nhập thành công với tài khoản Khách hàng")
    public void testLogin_CustomerSuccess() {
        test = extent.createTest("TC_SEL_LOG_01: Đăng nhập Khách hàng thành công (Smoke Test)");
        test.log(Status.INFO, "Mở trang chủ Bookstore: " + BASE_URL);

        StorefrontPage storefront = new StorefrontPage(driver);
        storefront.open(BASE_URL);

        test.log(Status.INFO, "Nhập thông tin Khách hàng: khachhang@bookstore.vn / Customer@123");
        storefront.login("khachhang@bookstore.vn", "Customer@123");

        test.log(Status.INFO, "Xác minh trạng thái đăng nhập thành công");
        Assert.assertTrue(storefront.isUserLoggedIn(), "Khách hàng đăng nhập thành công phải có nút Đăng xuất trên Header");
    }

    @Test(groups = {"smoke", "regression"}, priority = 2, description = "Kiểm thử đăng nhập thành công với tài khoản Quản trị viên (Admin)")
    public void testLogin_AdminSuccess() {
        test = extent.createTest("TC_SEL_LOG_02: Đăng nhập Quản trị viên (Admin) thành công (Smoke Test)");
        test.log(Status.INFO, "Mở trang chủ Bookstore và đăng nhập bằng tài khoản Admin");

        StorefrontPage storefront = new StorefrontPage(driver);
        storefront.open(BASE_URL);

        test.log(Status.INFO, "Nhập thông tin Admin: admin@bookstore.vn / Admin@123456");
        storefront.login("admin@bookstore.vn", "Admin@123456");

        Assert.assertTrue(storefront.isUserLoggedIn(), "Admin đăng nhập thành công");
    }

    @Test(groups = {"regression"}, priority = 3, description = "Kiểm thử đăng nhập thất bại khi sai mật khẩu")
    public void testLogin_WrongPassword_ShowsError() {
        test = extent.createTest("TC_SEL_LOG_03: Đăng nhập thất bại khi nhập sai mật khẩu");
        test.log(Status.INFO, "Nhập đúng email nhưng nhập sai mật khẩu");

        StorefrontPage storefront = new StorefrontPage(driver);
        storefront.open(BASE_URL);
        storefront.login("khachhang@bookstore.vn", "MatKhauSai123");

        String errorText = storefront.getAuthErrorText();
        test.log(Status.INFO, "Thông báo lỗi hiển thị: " + errorText);
        Assert.assertTrue(storefront.isAuthErrorDisplayed() || !storefront.isUserLoggedIn(),
                "Hệ thống phải hiển thị thông báo lỗi và không cấp session");
    }
}
