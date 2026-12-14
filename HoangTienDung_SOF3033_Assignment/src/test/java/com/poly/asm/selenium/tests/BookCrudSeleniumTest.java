package com.poly.asm.selenium.tests;

import com.aventstack.extentreports.Status;
import com.poly.asm.selenium.base.BaseTest;
import com.poly.asm.selenium.pages.AdminBookPage;
import com.poly.asm.selenium.pages.LoginPage;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

public class BookCrudSeleniumTest extends BaseTest {

    private AdminBookPage adminBookPage;

    @BeforeMethod(alwaysRun = true)
    public void loginAsAdmin() {
        // Đăng nhập quyền Admin trước mỗi bài test CRUD
        LoginPage loginPage = new LoginPage(driver);
        loginPage.open(BASE_URL);
        loginPage.login("admin@mocthu.vn", "Admin@123456");

        adminBookPage = new AdminBookPage(driver);
    }

    @Test(groups = {"smoke", "regression"}, priority = 1, description = "Kiểm thử tạo mới một cuốn sách (CREATE)")
    public void testCreateBook_Success() {
        test = extent.createTest("TC_SEL_CRUD_01: Thêm mới sách thành công (CREATE - Smoke Test)");
        test.log(Status.INFO, "Bấm nút Thêm Sách Mới");

        adminBookPage.clickAddNewBook();

        String uniqueTitle = "Sách Tự Động Test " + System.currentTimeMillis();
        test.log(Status.INFO, "Điền thông tin sách mới: " + uniqueTitle);

        adminBookPage.fillBookForm(
                uniqueTitle,
                "Tác Giả Selenium",
                "250000",
                "15",
                "1",
                "Mô tả sách kiểm thử tự động hóa bằng Selenium WebDriver"
        );

        test.log(Status.INFO, "Kiểm tra thông báo thành công và sự xuất hiện của sách trong bảng");
        Assert.assertTrue(adminBookPage.isSuccessAlertDisplayed(), "Phải có thông báo thêm mới thành công");
        Assert.assertTrue(adminBookPage.isBookTitlePresentInTable(uniqueTitle), "Tên sách mới phải xuất hiện trên bảng danh sách");
    }

    @Test(groups = {"smoke", "regression"}, priority = 2, description = "Kiểm thử tìm kiếm sách trong danh sách (READ)")
    public void testSearchBook_Success() {
        test = extent.createTest("TC_SEL_CRUD_02: Tìm kiếm sách theo từ khóa (READ - Smoke Test)");
        test.log(Status.INFO, "Nhập từ khóa tìm kiếm: Selenium");

        adminBookPage.search("Selenium");

        Assert.assertTrue(adminBookPage.isBookTitlePresentInTable("Selenium"), "Kết quả tìm kiếm phải chứa sách có từ khóa Selenium");
    }

    @Test(groups = {"regression"}, priority = 3, description = "Kiểm thử cập nhật thông tin sách (UPDATE)")
    public void testUpdateBook_Success() {
        test = extent.createTest("TC_SEL_CRUD_03: Cập nhật thông tin sách thành công (UPDATE)");
        test.log(Status.INFO, "Bấm nút Sửa cho cuốn sách đầu tiên");

        adminBookPage.clickEditFirstBook();

        String updatedTitle = "Sách Cập Nhật Lúc " + System.currentTimeMillis();
        test.log(Status.INFO, "Cập nhật tiêu đề thành: " + updatedTitle);

        adminBookPage.fillBookForm(
                updatedTitle,
                "Tác Giả Đã Cập Nhật",
                "299000",
                "25",
                "2",
                "Nội dung đã được biên tập và cập nhật mới nhất"
        );

        Assert.assertTrue(adminBookPage.isSuccessAlertDisplayed(), "Phải có thông báo cập nhật thành công");
        Assert.assertTrue(adminBookPage.isBookTitlePresentInTable(updatedTitle), "Tiêu đề mới phải hiển thị trong bảng");
    }

    @Test(groups = {"regression"}, priority = 4, description = "Kiểm thử xóa một cuốn sách (DELETE)")
    public void testDeleteBook_Success() {
        test = extent.createTest("TC_SEL_CRUD_04: Xóa sách khỏi hệ thống (DELETE)");
        test.log(Status.INFO, "Bấm nút Xóa cho cuốn sách đầu tiên và xác nhận popup");

        adminBookPage.clickDeleteFirstBook();

        Assert.assertTrue(adminBookPage.isSuccessAlertDisplayed(), "Phải có thông báo xóa sách thành công");
    }
}
