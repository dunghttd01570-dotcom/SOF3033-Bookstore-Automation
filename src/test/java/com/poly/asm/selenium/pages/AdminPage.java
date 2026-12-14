package com.poly.asm.selenium.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Select;

import java.util.List;

public class AdminPage extends BasePage {

    // Sidebar & Navigation
    private final By tabBooks = By.cssSelector("[data-admin-tab='books']");
    private final By tabOrders = By.cssSelector("[data-admin-tab='orders']");
    private final By btnAdminLogout = By.cssSelector("[data-action='admin-logout']");

    // Login on Admin
    private final By btnOpenAdminLogin = By.cssSelector("[data-action='open-admin-login']");
    private final By authForm = By.id("auth-form");
    private final By inputEmail = By.id("auth-email");
    private final By inputPassword = By.id("auth-password");
    private final By btnAuthSubmit = By.cssSelector("#auth-form button[type='submit']");

    // Admin Book CRUD
    private final By btnAddBook = By.cssSelector("[data-action='admin-add-book']");
    private final By adminSearchInput = By.id("admin-search");
    private final By bookForm = By.id("admin-book-form");

    // Book Form Fields
    private final By inputBookTitle = By.id("book-title");
    private final By inputBookAuthor = By.id("book-author");
    private final By selectBookCategory = By.id("book-category");
    private final By inputBookPrice = By.id("book-price");
    private final By inputBookStock = By.id("book-stock");
    private final By textareaDescription = By.id("book-description");
    private final By btnSaveBook = By.cssSelector("#admin-book-form button[type='submit']");
    private final By bookFormError = By.id("book-form-error");

    // Toast & Alerts
    private final By toastRegion = By.id("toast-region");

    public AdminPage(WebDriver driver) {
        super(driver);
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/admin");
    }

    public void loginAdmin(String email, String password) {
        if (isDisplayed(btnOpenAdminLogin)) {
            click(btnOpenAdminLogin);
        }
        wait.until(ExpectedConditions.visibilityOfElementLocated(authForm));
        type(inputEmail, email);
        type(inputPassword, password);
        click(btnAuthSubmit);
        wait.until(ExpectedConditions.invisibilityOfElementLocated(authForm));
    }

    public void navigateToBooksTab() {
        click(tabBooks);
        wait.until(ExpectedConditions.visibilityOfElementLocated(btnAddBook));
    }

    public void clickAddNewBook() {
        click(btnAddBook);
        wait.until(ExpectedConditions.visibilityOfElementLocated(bookForm));
    }

    public void fillBookForm(String title, String author, String price, String stock, String category, String description) {
        type(inputBookTitle, title);
        type(inputBookAuthor, author);
        type(inputBookPrice, price);
        type(inputBookStock, stock);
        if (category != null && !category.isEmpty()) {
            Select catSelect = new Select(waitForVisibility(selectBookCategory));
            catSelect.selectByVisibleText(category);
        }
        if (description != null) {
            type(textareaDescription, description);
        }
        click(btnSaveBook);
    }

    public void searchBook(String keyword) {
        type(adminSearchInput, keyword);
    }

    public boolean isBookTitlePresent(String title) {
        try {
            Thread.sleep(800); // Wait for search debounce
            List<WebElement> rows = driver.findElements(By.xpath("//td[contains(text(), '" + title + "')] | //strong[contains(text(), '" + title + "')]"));
            return !rows.isEmpty();
        } catch (Exception e) {
            return false;
        }
    }

    public void clickEditFirstBook() {
        List<WebElement> editButtons = driver.findElements(By.cssSelector("[data-action='edit-book']"));
        if (!editButtons.isEmpty()) {
            editButtons.get(0).click();
            wait.until(ExpectedConditions.visibilityOfElementLocated(bookForm));
        }
    }

    public void clickDeleteFirstBook() {
        List<WebElement> deleteButtons = driver.findElements(By.cssSelector("[data-action='delete-book']"));
        if (!deleteButtons.isEmpty()) {
            deleteButtons.get(0).click();
            try {
                driver.switchTo().alert().accept();
            } catch (Exception ignored) {
            }
        }
    }

    public String getToastMessage() {
        try {
            WebElement toast = wait.until(ExpectedConditions.visibilityOfElementLocated(toastRegion));
            return toast.getText();
        } catch (Exception e) {
            return "";
        }
    }
}
