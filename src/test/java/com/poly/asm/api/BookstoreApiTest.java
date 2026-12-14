package com.poly.asm.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Kiểm thử Tích hợp Controller & API Bookstore - JUnit 5")
public class BookstoreApiTest {

    private static final String BASE_URL = System.getProperty("baseUrl", "http://localhost:3000");
    private static HttpClient client;
    private static ObjectMapper mapper;
    private static String csrfToken = "";

    @BeforeAll
    static void setUpAll() throws Exception {
        client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        mapper = new ObjectMapper();

        // Lấy CSRF Token từ /api/bootstrap nếu có
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASE_URL + "/api/bootstrap"))
                    .GET()
                    .build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) {
                JsonNode root = mapper.readTree(response.body());
                if (root.has("csrfToken")) {
                    csrfToken = root.get("csrfToken").asText();
                }
            }
        } catch (Exception ignored) {
        }
    }

    @Test
    @DisplayName("TC_API_01: Kiểm tra API Bootstrap hệ thống (/api/bootstrap)")
    void testBootstrapApi() throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/api/bootstrap"))
                .GET()
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        assertEquals(200, response.statusCode(), "API Bootstrap phải trả về HTTP 200 OK");
        JsonNode root = mapper.readTree(response.body());
        assertTrue(root.has("books") || root.has("categories"), "Bootstrap phải chứa danh mục hoặc sách");
    }

    @Test
    @DisplayName("TC_API_02: Đăng ký tài khoản mới qua API (/api/auth/register)")
    void testRegisterApi_Success() throws Exception {
        String uniqueEmail = "api_user_" + System.currentTimeMillis() + "@bookstore.vn";
        String payload = String.format("{\"name\":\"Test API User\",\"email\":\"%s\",\"password\":\"ApiPass@123\",\"phone\":\"0912345678\"}", uniqueEmail);

        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/api/auth/register"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(payload));

        if (!csrfToken.isEmpty()) {
            builder.header("X-CSRF-Token", csrfToken);
        }

        HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());

        assertTrue(response.statusCode() == 200 || response.statusCode() == 201, "Đăng ký mới phải trả về 200 hoặc 201");
    }

    @Test
    @DisplayName("TC_API_03: Từ chối đăng ký khi email đã tồn tại (/api/auth/register)")
    void testRegisterApi_DuplicateEmail() throws Exception {
        String payload = "{\"name\":\"Trùng Email\",\"email\":\"khachhang@bookstore.vn\",\"password\":\"Customer@123\"}";

        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/api/auth/register"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(payload));

        if (!csrfToken.isEmpty()) {
            builder.header("X-CSRF-Token", csrfToken);
        }

        HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());

        assertTrue(response.statusCode() == 400 || response.statusCode() == 409, "Trùng email phải trả về lỗi 400 hoặc 409");
    }

    @Test
    @DisplayName("TC_API_04: Đăng nhập thành công quyền Admin (/api/auth/login)")
    void testLoginApi_AdminSuccess() throws Exception {
        String payload = "{\"email\":\"admin@bookstore.vn\",\"password\":\"Admin@123456\"}";

        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/api/auth/login"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(payload));

        if (!csrfToken.isEmpty()) {
            builder.header("X-CSRF-Token", csrfToken);
        }

        HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());

        assertEquals(200, response.statusCode(), "Admin đăng nhập phải trả về HTTP 200");
        JsonNode root = mapper.readTree(response.body());
        if (root.has("user")) {
            assertEquals("admin", root.get("user").get("role").asText());
        }
    }

    @Test
    @DisplayName("TC_API_05: Đăng nhập thành công quyền Khách hàng (/api/auth/login)")
    void testLoginApi_CustomerSuccess() throws Exception {
        String payload = "{\"email\":\"khachhang@bookstore.vn\",\"password\":\"Customer@123\"}";

        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/api/auth/login"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(payload));

        if (!csrfToken.isEmpty()) {
            builder.header("X-CSRF-Token", csrfToken);
        }

        HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());

        assertEquals(200, response.statusCode(), "Khách hàng đăng nhập phải trả về HTTP 200");
    }

    @Test
    @DisplayName("TC_API_06: Đăng nhập thất bại khi sai mật khẩu (/api/auth/login)")
    void testLoginApi_WrongPassword() throws Exception {
        String payload = "{\"email\":\"khachhang@bookstore.vn\",\"password\":\"WrongPassword123\"}";

        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/api/auth/login"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(payload));

        if (!csrfToken.isEmpty()) {
            builder.header("X-CSRF-Token", csrfToken);
        }

        HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());

        assertTrue(response.statusCode() == 400 || response.statusCode() == 401, "Sai mật khẩu phải trả về lỗi 400 hoặc 401");
    }

    @Test
    @DisplayName("TC_API_07: Lấy danh sách catalog sách (/api/books)")
    void testGetBooksCatalogApi() throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/api/books"))
                .GET()
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        assertEquals(200, response.statusCode());
        JsonNode root = mapper.readTree(response.body());
        assertTrue(root.isArray(), "Kết quả /api/books phải là một mảng sách");
        assertTrue(root.size() > 0, "Cơ sở dữ liệu phải có sách");
    }

    @Test
    @DisplayName("TC_API_08: Chặn truy cập API Quản trị khi chưa đăng nhập (/api/admin/books)")
    void testAdminApi_UnauthorizedWithoutSession() throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/api/admin/books"))
                .GET()
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        assertTrue(response.statusCode() == 401 || response.statusCode() == 403, "Chưa đăng nhập admin phải bị chặn 401 hoặc 403");
    }
}
