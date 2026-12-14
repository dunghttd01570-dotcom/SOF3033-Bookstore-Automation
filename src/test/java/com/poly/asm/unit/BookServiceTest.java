package com.poly.asm.unit;

import com.poly.asm.dto.BookDto;
import com.poly.asm.model.Book;
import com.poly.asm.model.Category;
import com.poly.asm.repository.BookRepository;
import com.poly.asm.repository.CategoryRepository;
import com.poly.asm.service.BookService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Kiểm thử nghiệp vụ quản lý sách - BookServiceTest")
public class BookServiceTest {

    @Mock
    private BookRepository bookRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private BookService bookService;

    private Category mockCategory;
    private Book mockBook;
    private BookDto validBookDto;

    @BeforeEach
    void setUp() {
        mockCategory = new Category("Công nghệ", "Sách CNTT");
        mockCategory.setId(1L);

        mockBook = new Book(
                "Kiểm thử nâng cao Java",
                "Nguyễn Văn A",
                150000.0,
                20,
                "Sách kiểm thử",
                "book.jpg",
                mockCategory
        );
        mockBook.setId(1L);

        validBookDto = new BookDto(
                null,
                "Kiểm thử nâng cao Java",
                "Nguyễn Văn A",
                150000.0,
                20,
                "Sách kiểm thử",
                "book.jpg",
                1L
        );
    }

    @Test
    @DisplayName("TC_BOOK_01: Lấy danh sách tất cả sách")
    void testFindAllBooks() {
        when(bookRepository.findAll()).thenReturn(List.of(mockBook));

        List<Book> books = bookService.findAll();

        assertEquals(1, books.size());
        assertEquals("Kiểm thử nâng cao Java", books.get(0).getTitle());
    }

    @Test
    @DisplayName("TC_BOOK_02: Tìm kiếm sách theo ID hợp lệ")
    void testFindById_Found() {
        when(bookRepository.findById(1L)).thenReturn(Optional.of(mockBook));

        Optional<Book> foundBook = bookService.findById(1L);

        assertTrue(foundBook.isPresent());
        assertEquals(1L, foundBook.get().getId());
    }

    @Test
    @DisplayName("TC_BOOK_03: Tìm kiếm sách theo ID không tồn tại")
    void testFindById_NotFound() {
        when(bookRepository.findById(999L)).thenReturn(Optional.empty());

        Optional<Book> foundBook = bookService.findById(999L);

        assertTrue(foundBook.isEmpty());
    }

    @Test
    @DisplayName("TC_BOOK_04: Thêm sách mới thành công khi dữ liệu hợp lệ")
    void testSave_NewBook_Success() {
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(mockCategory));
        when(bookRepository.save(any(Book.class))).thenReturn(mockBook);

        Book savedBook = bookService.save(validBookDto);

        assertNotNull(savedBook);
        assertEquals("Kiểm thử nâng cao Java", savedBook.getTitle());
        verify(bookRepository, times(1)).save(any(Book.class));
    }

    @Test
    @DisplayName("TC_BOOK_05: Cập nhật sách đã tồn tại thành công")
    void testSave_UpdateBook_Success() {
        validBookDto.setId(1L);
        validBookDto.setTitle("Kiểm thử nâng cao Java (Tái bản 2026)");

        when(categoryRepository.findById(1L)).thenReturn(Optional.of(mockCategory));
        when(bookRepository.findById(1L)).thenReturn(Optional.of(mockBook));
        when(bookRepository.save(any(Book.class))).thenReturn(mockBook);

        Book updatedBook = bookService.save(validBookDto);

        assertNotNull(updatedBook);
        verify(bookRepository, times(1)).save(any(Book.class));
    }

    @Test
    @DisplayName("TC_BOOK_06: Thêm sách thất bại khi giá nhỏ hơn hoặc bằng 0")
    void testSave_InvalidPrice_ThrowsException() {
        validBookDto.setPrice(0.0);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> {
            bookService.save(validBookDto);
        });

        assertEquals("Giá sách phải lớn hơn 0", ex.getMessage());
        verify(bookRepository, never()).save(any(Book.class));
    }

    @Test
    @DisplayName("TC_BOOK_07: Thêm sách thất bại khi số lượng âm")
    void testSave_NegativeStock_ThrowsException() {
        validBookDto.setStock(-5);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> {
            bookService.save(validBookDto);
        });

        assertEquals("Số lượng tồn kho không được âm", ex.getMessage());
        verify(bookRepository, never()).save(any(Book.class));
    }

    @Test
    @DisplayName("TC_BOOK_08: Thêm sách thất bại khi thể loại không tồn tại")
    void testSave_CategoryNotFound_ThrowsException() {
        when(categoryRepository.findById(999L)).thenReturn(Optional.empty());
        validBookDto.setCategoryId(999L);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> {
            bookService.save(validBookDto);
        });

        assertEquals("Thể loại sách không tồn tại", ex.getMessage());
        verify(bookRepository, never()).save(any(Book.class));
    }

    @Test
    @DisplayName("TC_BOOK_09: Xóa sách thành công khi ID tồn tại")
    void testDelete_Success() {
        when(bookRepository.existsById(1L)).thenReturn(true);
        doNothing().when(bookRepository).deleteById(1L);

        assertDoesNotThrow(() -> bookService.delete(1L));
        verify(bookRepository, times(1)).deleteById(1L);
    }

    @Test
    @DisplayName("TC_BOOK_10: Xóa sách thất bại khi ID không tồn tại")
    void testDelete_NotFound_ThrowsException() {
        when(bookRepository.existsById(999L)).thenReturn(false);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> {
            bookService.delete(999L);
        });

        assertEquals("Không tìm thấy sách cần xóa với ID: 999", ex.getMessage());
        verify(bookRepository, never()).deleteById(anyLong());
    }

    @Test
    @DisplayName("TC_BOOK_11: Tìm kiếm sách theo từ khóa")
    void testSearchBooks() {
        when(bookRepository.searchBooks("Java")).thenReturn(List.of(mockBook));

        List<Book> result = bookService.search("Java");

        assertEquals(1, result.size());
        verify(bookRepository, times(1)).searchBooks("Java");
    }
}
