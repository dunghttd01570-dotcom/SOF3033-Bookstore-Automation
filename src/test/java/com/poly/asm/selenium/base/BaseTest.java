package com.poly.asm.selenium.base;

import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.Status;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;
import com.aventstack.extentreports.reporter.configuration.Theme;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.testng.ITestResult;
import org.testng.annotations.*;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;

public abstract class BaseTest {

    protected WebDriver driver;
    protected static ExtentReports extent;
    protected static ExtentSparkReporter spark;
    protected ExtentTest test;

    // Default to port 3000 where Web bán sách runs
    protected static final String BASE_URL = System.getProperty("baseUrl", "http://localhost:3000");

    @BeforeSuite(alwaysRun = true)
    public void setupSuite() {
        String reportPath = "target/extent-reports/ExtentReport.html";
        File dir = new File("target/extent-reports");
        if (!dir.exists()) {
            dir.mkdirs();
        }

        spark = new ExtentSparkReporter(reportPath);
        spark.config().setDocumentTitle("Báo Cáo Kiểm Thử Tự Động - Web Bán Sách (BOOKSTORE ONLINE)");
        spark.config().setReportName("Selenium WebDriver & TestNG Automation Report");
        spark.config().setTheme(Theme.STANDARD);

        extent = new ExtentReports();
        extent.attachReporter(spark);
        extent.setSystemInfo("Học viên", "Hoàng Tiến Dũng (TD01570)");
        extent.setSystemInfo("Môn học", "Kiểm thử nâng cao cùng AI (SOF3033)");
        extent.setSystemInfo("Ứng dụng", "BOOKSTORE - NHÀ SÁCH ONLINE (http://localhost:3000)");
        extent.setSystemInfo("Môi trường", "Chrome / Selenium 4 / Node.js & SQLite3");
    }

    @BeforeMethod(alwaysRun = true)
    public void setUp() {
        WebDriverManager.chromedriver().setup();

        ChromeOptions options = new ChromeOptions();
        String headless = System.getProperty("headless", "true");
        if ("true".equalsIgnoreCase(headless)) {
            options.addArguments("--headless=new");
        }
        options.addArguments("--no-sandbox");
        options.addArguments("--disable-dev-shm-usage");
        options.addArguments("--disable-gpu");
        options.addArguments("--window-size=1920,1080");
        options.addArguments("--remote-allow-origins=*");

        driver = new ChromeDriver(options);
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));
        driver.manage().timeouts().pageLoadTimeout(Duration.ofSeconds(20));
        driver.manage().window().maximize();
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown(ITestResult result) {
        if (test != null) {
            if (result.getStatus() == ITestResult.FAILURE) {
                test.log(Status.FAIL, "Test Case FAILED: " + result.getThrowable().getMessage());
                takeScreenshot(result.getName());
            } else if (result.getStatus() == ITestResult.SUCCESS) {
                test.log(Status.PASS, "Test Case PASSED thành công");
            } else if (result.getStatus() == ITestResult.SKIP) {
                test.log(Status.SKIP, "Test Case SKIPPED");
            }
        }

        if (driver != null) {
            driver.quit();
        }
    }

    @AfterSuite(alwaysRun = true)
    public void tearDownSuite() {
        if (extent != null) {
            extent.flush();
        }
    }

    private void takeScreenshot(String testName) {
        if (driver instanceof TakesScreenshot takesScreenshot) {
            try {
                File src = takesScreenshot.getScreenshotAs(OutputType.FILE);
                Path destDir = Paths.get("target/screenshots");
                Files.createDirectories(destDir);
                Path destFile = destDir.resolve(testName + "_" + System.currentTimeMillis() + ".png");
                Files.copy(src.toPath(), destFile);
                if (test != null) {
                    test.addScreenCaptureFromPath(destFile.toString());
                }
            } catch (IOException e) {
                System.err.println("Không thể chụp ảnh màn hình: " + e.getMessage());
            }
        }
    }
}
