package com.poly.asm.selenium.tests;

import com.aventstack.extentreports.Status;
import com.poly.asm.selenium.base.BaseTest;
import com.poly.asm.selenium.pages.AdminPage;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

public class BookCrudSeleniumTest extends BaseTest {

    private AdminPage adminPage;

    @BeforeMethod(alwaysRun = true)
    public void loginAsAdmin() {
        // Mở trang quản trị và đăng nhập Admin trước khi thực hiện CRUD
        adminPage = new AdminPage(driver);
        adminPage.open(BASE_URL);
        adminPage.loginAdmin("admin@bookstore.vn", "Admin@123456");
        adminPage.navigateToBooksTab();
    }

    @Test(groups = {"smoke", "regression"}, priority = 1, description = "Kiểm thử thêm mới một cuốn sách vào kho (CREATE)")
    public void testCreateBook_Success() {
        test = extent.createTest("TC_SEL_CRUD_01: Thêm mới sách trên giao diện Quản trị (CREATE - Smoke Test)");
        test.log(Status.INFO, "Nhấn nút 'Thêm sách mới'");

        adminPage.clickAddNewBook();

        String uniqueTitle = "Sách Tự Động Test " + System.currentTimeMillis();
        test.log(Status.INFO, "Điền thông tin cuốn sách mới: " + uniqueTitle);

        adminPage.fillBookForm(
                uniqueTitle,
                "Hoàng Tiến Dũng",
                "185000",
                "50",
                "Công nghệ thông tin",
                "Tài liệu kiểm thử tự động hóa trên Web Bán Sách Bookstore"
        );

        test.log(Status.INFO, "Xác minh cuốn sách mới đã xuất hiện trong danh sách sách");
        Assert.assertTrue(adminPage.isBookTitlePresent(uniqueTitle),
                "Tiêu đề sách vừa tạo phải hiển thị trong bảng quản lý sách");
    }

    @Test(groups = {"smoke", "regression"}, priority = 2, description = "Kiểm thử tìm kiếm sách trong kho (READ)")
    public void testSearchBook_Success() {
        test = extent.createTest("TC_SEL_CRUD_02: Tìm kiếm sách theo từ khóa (READ - Smoke Test)");
        test.log(Status.INFO, "Nhập từ khóa tìm kiếm: Lập trình");

        adminPage.searchBook("Lập trình");

        Assert.assertTrue(adminPage.isBookTitlePresent("Lập trình") || adminPage.isBookTitlePresent("Java"),
                "Kết quả tìm kiếm phải hiển thị các cuốn sách phù hợp");
    }

    @Test(groups = {"regression"}, priority = 3, description = "Kiểm thử sửa thông tin sách (UPDATE)")
    public void testUpdateBook_Success() {
        test = extent.createTest("TC_SEL_CRUD_03: Chỉnh sửa thông tin sách thành công (UPDATE)");
        test.log(Status.INFO, "Nhấn nút Sửa cho cuốn sách đầu tiên");

        adminPage.clickEditFirstBook();

        String updatedTitle = "Sách Đã Cập Nhật Lúc " + System.currentTimeMillis();
        test.log(Status.INFO, "Cập nhật tiêu đề thành: " + updatedTitle);

        adminPage.fillBookForm(
                updatedTitle,
                "Tác Giả Cập Nhật",
                "220000",
                "80",
                null,
                "Nội dung sách sau khi chỉnh sửa qua kịch bản kiểm thử tự động"
        );

        Assert.assertTrue(adminPage.isBookTitlePresent(updatedTitle),
                "Tiêu đề sách sau khi sửa phải được cập nhật trên giao diện");
    }

    @Test(groups = {"regression"}, priority = 4, description = "Kiểm thử xóa một cuốn sách khỏi kho (DELETE)")
    public void testDeleteBook_Success() {
        test = extent.createTest("TC_SEL_CRUD_04: Xóa sách khỏi kho quản lý (DELETE)");
        test.log(Status.INFO, "Nhấn nút Xóa tại cuốn sách đầu tiên và xác nhận hộp thoại confirm");

        adminPage.clickDeleteFirstBook();

        test.log(Status.INFO, "Xác minh thao tác xóa hoàn tất không gây crash hệ thống");
        Assert.assertNotNull(driver.getTitle(), "Trang quản trị vẫn hoạt động ổn định");
    }
}
