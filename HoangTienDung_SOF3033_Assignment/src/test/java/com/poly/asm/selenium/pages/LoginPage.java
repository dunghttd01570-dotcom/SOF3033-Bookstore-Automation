package com.poly.asm.selenium.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class LoginPage extends BasePage {

    private final By emailInput = By.id("email");
    private final By passwordInput = By.id("password");
    private final By loginButton = By.id("btnLogin");
    private final By errorAlert = By.id("alertLoginError");
    private final By successAlert = By.id("alertLoginSuccess");
    private final By emailError = By.id("emailError");
    private final By passwordError = By.id("passwordError");
    private final By registerLink = By.id("linkToRegister");

    public LoginPage(WebDriver driver) {
        super(driver);
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/login");
    }

    public void enterEmail(String email) {
        type(emailInput, email);
    }

    public void enterPassword(String password) {
        type(passwordInput, password);
    }

    public void clickLogin() {
        click(loginButton);
    }

    public void login(String email, String password) {
        enterEmail(email);
        enterPassword(password);
        clickLogin();
    }

    public String getErrorMessage() {
        return getText(errorAlert);
    }

    public boolean isErrorAlertDisplayed() {
        return isDisplayed(errorAlert);
    }

    public boolean isSuccessAlertDisplayed() {
        return isDisplayed(successAlert);
    }

    public String getEmailErrorText() {
        return getText(emailError);
    }

    public String getPasswordErrorText() {
        return getText(passwordError);
    }

    public void clickRegisterLink() {
        click(registerLink);
    }
}
