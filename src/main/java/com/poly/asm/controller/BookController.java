package com.poly.asm.controller;

import com.poly.asm.dto.BookDto;
import com.poly.asm.model.Book;
import com.poly.asm.model.Category;
import com.poly.asm.service.BookService;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.List;
import java.util.Optional;

@Controller
@RequestMapping("/admin/books")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping
    public String listBooks(@RequestParam(name = "keyword", required = false) String keyword,
                            Model model) {
        List<Book> books = bookService.search(keyword);
        model.addAttribute("books", books);
        model.addAttribute("keyword", keyword);
        return "admin/books";
    }

    @GetMapping("/create")
    public String showCreateForm(Model model) {
        if (!model.containsAttribute("bookDto")) {
            model.addAttribute("bookDto", new BookDto());
        }
        List<Category> categories = bookService.findAllCategories();
        model.addAttribute("categories", categories);
        model.addAttribute("pageTitle", "Thêm Sách Mới");
        return "admin/book-form";
    }

    @PostMapping("/save")
    public String saveBook(@Valid @ModelAttribute("bookDto") BookDto bookDto,
                           BindingResult bindingResult,
                           Model model,
                           RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            model.addAttribute("categories", bookService.findAllCategories());
            model.addAttribute("pageTitle", bookDto.getId() != null ? "Cập Nhật Sách" : "Thêm Sách Mới");
            return "admin/book-form";
        }

        try {
            bookService.save(bookDto);
            String message = bookDto.getId() != null ? "Cập nhật sách thành công!" : "Thêm sách mới thành công!";
            redirectAttributes.addFlashAttribute("successMessage", message);
            return "redirect:/admin/books";
        } catch (IllegalArgumentException ex) {
            model.addAttribute("errorMessage", ex.getMessage());
            model.addAttribute("categories", bookService.findAllCategories());
            model.addAttribute("pageTitle", bookDto.getId() != null ? "Cập Nhật Sách" : "Thêm Sách Mới");
            return "admin/book-form";
        }
    }

    @GetMapping("/edit/{id}")
    public String showEditForm(@PathVariable("id") Long id,
                               Model model,
                               RedirectAttributes redirectAttributes) {
        Optional<Book> bookOpt = bookService.findById(id);
        if (bookOpt.isEmpty()) {
            redirectAttributes.addFlashAttribute("errorMessage", "Không tìm thấy cuốn sách với ID: " + id);
            return "redirect:/admin/books";
        }

        Book book = bookOpt.get();
        BookDto bookDto = new BookDto(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getPrice(),
                book.getStock(),
                book.getDescription(),
                book.getImageUrl(),
                book.getCategory() != null ? book.getCategory().getId() : null
        );

        model.addAttribute("bookDto", bookDto);
        model.addAttribute("categories", bookService.findAllCategories());
        model.addAttribute("pageTitle", "Cập Nhật Sách");
        return "admin/book-form";
    }

    @GetMapping("/delete/{id}")
    public String deleteBook(@PathVariable("id") Long id,
                             RedirectAttributes redirectAttributes) {
        try {
            bookService.delete(id);
            redirectAttributes.addFlashAttribute("successMessage", "Xóa sách thành công!");
        } catch (IllegalArgumentException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
        }
        return "redirect:/admin/books";
    }
}
