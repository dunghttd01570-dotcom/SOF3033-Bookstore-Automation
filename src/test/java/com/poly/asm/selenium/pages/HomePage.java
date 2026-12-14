package com.poly.asm.selenium.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class HomePage extends BasePage {

    private final By searchInput = By.id("inputHomeSearch");
    private final By searchButton = By.id("btnHomeSearch");
    private final By navLogin = By.id("navLogin");
    private final By navRegister = By.id("navRegister");
    private final By userGreeting = By.id("navUserGreeting");
    private final By cartBadge = By.id("cartBadge");

    public HomePage(WebDriver driver) {
        super(driver);
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/");
    }

    public void search(String keyword) {
        type(searchInput, keyword);
        click(searchButton);
    }

    public String getUserGreetingText() {
        return getText(userGreeting);
    }

    public boolean isUserLoggedIn() {
        return isDisplayed(userGreeting);
    }

    public String getCartItemCount() {
        return getText(cartBadge);
    }
}
