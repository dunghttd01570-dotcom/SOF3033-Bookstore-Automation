package com.poly.asm.selenium.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;

public class StorefrontPage extends BasePage {

    // Header buttons
    private final By btnNavLogin = By.cssSelector("[data-action='login']");
    private final By btnNavRegister = By.cssSelector("[data-action='register']");
    private final By btnNavLogout = By.cssSelector("[data-action='logout']");
    private final By authContainer = By.id("auth-nav-container");

    // Modal & Form elements
    private final By modalLayer = By.id("modal-layer");
    private final By authForm = By.id("auth-form");
    private final By inputName = By.id("auth-name");
    private final By inputEmail = By.id("auth-email");
    private final By inputPassword = By.id("auth-password");
    private final By inputPhone = By.id("auth-phone");
    private final By btnAuthSubmit = By.cssSelector("#auth-form button[type='submit']");
    private final By authError = By.id("auth-error");

    // Search and Cart
    private final By searchInput = By.id("site-search");
    private final By cartButton = By.cssSelector("[data-action='cart']");
    private final By cartCount = By.id("cart-count");

    // Toast
    private final By toastRegion = By.id("toast-region");

    public StorefrontPage(WebDriver driver) {
        super(driver);
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/");
    }

    public void openLoginModal() {
        click(btnNavLogin);
        wait.until(ExpectedConditions.visibilityOfElementLocated(authForm));
    }

    public void openRegisterModal() {
        click(btnNavRegister);
        wait.until(ExpectedConditions.visibilityOfElementLocated(authForm));
    }

    public void login(String email, String password) {
        openLoginModal();
        type(inputEmail, email);
        type(inputPassword, password);
        click(btnAuthSubmit);
    }

    public void register(String name, String email, String password, String phone) {
        openRegisterModal();
        type(inputName, name);
        type(inputEmail, email);
        type(inputPassword, password);
        if (phone != null) {
            type(inputPhone, phone);
        }
        click(btnAuthSubmit);
    }

    public boolean isUserLoggedIn() {
        try {
            return wait.until(ExpectedConditions.visibilityOfElementLocated(btnNavLogout)).isDisplayed();
        } catch (Exception e) {
            return false;
        }
    }

    public String getAuthErrorText() {
        try {
            WebElement errorElem = wait.until(ExpectedConditions.visibilityOfElementLocated(authError));
            return errorElem.getText();
        } catch (Exception e) {
            return "";
        }
    }

    public boolean isAuthErrorDisplayed() {
        try {
            return driver.findElement(authError).isDisplayed();
        } catch (Exception e) {
            return false;
        }
    }

    public void search(String keyword) {
        type(searchInput, keyword);
    }

    public String getCartCount() {
        return getText(cartCount);
    }
}
