package com.poly.asm.selenium.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class RegisterPage extends BasePage {

    private final By fullNameInput = By.id("fullName");
    private final By emailInput = By.id("email");
    private final By passwordInput = By.id("password");
    private final By confirmPasswordInput = By.id("confirmPassword");
    private final By phoneInput = By.id("phone");
    private final By addressInput = By.id("address");
    private final By registerButton = By.id("btnRegister");
    private final By alertError = By.id("alertRegisterError");
    private final By fullNameError = By.id("fullNameError");
    private final By emailError = By.id("emailError");
    private final By passwordError = By.id("passwordError");
    private final By confirmPasswordError = By.id("confirmPasswordError");

    public RegisterPage(WebDriver driver) {
        super(driver);
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/register");
    }

    public void register(String fullName, String email, String password, String confirmPassword, String phone, String address) {
        type(fullNameInput, fullName);
        type(emailInput, email);
        type(passwordInput, password);
        type(confirmPasswordInput, confirmPassword);
        type(phoneInput, phone);
        type(addressInput, address);
        click(registerButton);
    }

    public String getAlertErrorText() {
        return getText(alertError);
    }

    public boolean isAlertErrorDisplayed() {
        return isDisplayed(alertError);
    }

    public boolean isFullNameErrorDisplayed() {
        return isDisplayed(fullNameError);
    }

    public boolean isEmailErrorDisplayed() {
        return isDisplayed(emailError);
    }

    public boolean isPasswordErrorDisplayed() {
        return isDisplayed(passwordError);
    }

    public boolean isConfirmPasswordErrorDisplayed() {
        return isDisplayed(confirmPasswordError);
    }
}
