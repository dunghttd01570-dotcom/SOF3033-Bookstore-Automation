package com.poly.asm.controller;

import com.poly.asm.dto.BookDto;
import com.poly.asm.model.Book;
import com.poly.asm.model.Category;
import com.poly.asm.service.BookService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(BookController.class)
@DisplayName("Kiểm thử Controller CRUD Sách - BookControllerTest")
public class BookControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private BookService bookService;

    private Book mockBook;
    private Category mockCategory;

    @BeforeEach
    void setUp() {
        mockCategory = new Category("Công nghệ", "Mô tả CNTT");
        mockCategory.setId(1L);

        mockBook = new Book("Lập trình Java", "Tác giả A", 120000.0, 15, "Mô tả", "img.jpg", mockCategory);
        mockBook.setId(1L);
    }

    @Test
    @DisplayName("TC_CTRL_BOOK_01: Hiển thị danh sách sách tại /admin/books")
    void testListBooks() throws Exception {
        when(bookService.search(null)).thenReturn(List.of(mockBook));

        mockMvc.perform(get("/admin/books"))
                .andExpect(status().isOk())
                .andExpect(view().name("admin/books"))
                .andExpect(model().attributeExists("books"));
    }

    @Test
    @DisplayName("TC_CTRL_BOOK_02: Hiển thị form tạo sách mới tại /admin/books/create")
    void testShowCreateForm() throws Exception {
        when(bookService.findAllCategories()).thenReturn(List.of(mockCategory));

        mockMvc.perform(get("/admin/books/create"))
                .andExpect(status().isOk())
                .andExpect(view().name("admin/book-form"))
                .andExpect(model().attributeExists("bookDto", "categories", "pageTitle"));
    }

    @Test
    @DisplayName("TC_CTRL_BOOK_03: Lưu sách mới thành công và chuyển hướng về danh sách")
    void testSaveBook_Success() throws Exception {
        when(bookService.save(any(BookDto.class))).thenReturn(mockBook);

        mockMvc.perform(post("/admin/books/save")
                        .param("title", "Sách mới xuất bản")
                        .param("author", "Tác giả mới")
                        .param("price", "99000")
                        .param("stock", "50")
                        .param("categoryId", "1"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/admin/books"))
                .andExpect(flash().attributeExists("successMessage"));
    }

    @Test
    @DisplayName("TC_CTRL_BOOK_04: Lưu sách thất bại khi tiêu đề rỗng (Validation error)")
    void testSaveBook_ValidationFails() throws Exception {
        when(bookService.findAllCategories()).thenReturn(List.of(mockCategory));

        mockMvc.perform(post("/admin/books/save")
                        .param("title", "")
                        .param("author", "Tác giả")
                        .param("price", "99000")
                        .param("stock", "50")
                        .param("categoryId", "1"))
                .andExpect(status().isOk())
                .andExpect(view().name("admin/book-form"))
                .andExpect(model().hasErrors());
    }

    @Test
    @DisplayName("TC_CTRL_BOOK_05: Hiển thị form sửa sách khi ID tồn tại")
    void testShowEditForm_Found() throws Exception {
        when(bookService.findById(1L)).thenReturn(Optional.of(mockBook));
        when(bookService.findAllCategories()).thenReturn(List.of(mockCategory));

        mockMvc.perform(get("/admin/books/edit/1"))
                .andExpect(status().isOk())
                .andExpect(view().name("admin/book-form"))
                .andExpect(model().attributeExists("bookDto"));
    }

    @Test
    @DisplayName("TC_CTRL_BOOK_06: Form sửa sách chuyển hướng nếu ID không tồn tại")
    void testShowEditForm_NotFound() throws Exception {
        when(bookService.findById(999L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/admin/books/edit/999"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/admin/books"))
                .andExpect(flash().attributeExists("errorMessage"));
    }

    @Test
    @DisplayName("TC_CTRL_BOOK_07: Xóa sách thành công khi ID hợp lệ")
    void testDeleteBook_Success() throws Exception {
        doNothing().when(bookService).delete(1L);

        mockMvc.perform(get("/admin/books/delete/1"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/admin/books"))
                .andExpect(flash().attributeExists("successMessage"));
    }
}
