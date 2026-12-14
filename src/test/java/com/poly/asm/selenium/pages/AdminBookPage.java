package com.poly.asm.selenium.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;

import java.util.List;

public class AdminBookPage extends BasePage {

    private final By btnAddNewBook = By.id("btnAddNewBook");
    private final By searchKeywordInput = By.id("searchKeyword");
    private final By btnSearch = By.id("btnSearch");
    private final By alertSuccess = By.id("alertCrudSuccess");
    private final By alertError = By.id("alertCrudError");
    private final By tableBooks = By.id("tableBooks");

    // Form locators (on /admin/books/create or edit)
    private final By titleInput = By.id("title");
    private final By authorInput = By.id("author");
    private final By priceInput = By.id("price");
    private final By stockInput = By.id("stock");
    private final By categorySelect = By.id("categoryId");
    private final By imageUrlInput = By.id("imageUrl");
    private final By descriptionInput = By.id("description");
    private final By btnSaveBook = By.id("btnSaveBook");

    public AdminBookPage(WebDriver driver) {
        super(driver);
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/admin/books");
    }

    public void clickAddNewBook() {
        click(btnAddNewBook);
    }

    public void fillBookForm(String title, String author, String price, String stock, String categoryIndex, String description) {
        type(titleInput, title);
        type(authorInput, author);
        type(priceInput, price);
        type(stockInput, stock);
        if (categoryIndex != null && !categoryIndex.isEmpty()) {
            WebElement selectElem = waitForVisibility(categorySelect);
            Select select = new Select(selectElem);
            select.selectByIndex(Integer.parseInt(categoryIndex));
        }
        if (description != null) {
            type(descriptionInput, description);
        }
        click(btnSaveBook);
    }

    public void search(String keyword) {
        type(searchKeywordInput, keyword);
        click(btnSearch);
    }

    public boolean isBookTitlePresentInTable(String expectedTitle) {
        List<WebElement> titles = driver.findElements(By.className("book-title"));
        for (WebElement elem : titles) {
            if (elem.getText().contains(expectedTitle)) {
                return true;
            }
        }
        return false;
    }

    public String getSuccessAlertText() {
        return getText(alertSuccess);
    }

    public boolean isSuccessAlertDisplayed() {
        return isDisplayed(alertSuccess);
    }

    public void clickEditFirstBook() {
        List<WebElement> editButtons = driver.findElements(By.xpath("//a[contains(@id, 'btnEdit-')]"));
        if (!editButtons.isEmpty()) {
            editButtons.get(0).click();
        }
    }

    public void clickDeleteFirstBook() {
        List<WebElement> deleteButtons = driver.findElements(By.xpath("//a[contains(@id, 'btnDelete-')]"));
        if (!deleteButtons.isEmpty()) {
            deleteButtons.get(0).click();
            try {
                driver.switchTo().alert().accept();
            } catch (Exception ignored) {
            }
        }
    }
}
