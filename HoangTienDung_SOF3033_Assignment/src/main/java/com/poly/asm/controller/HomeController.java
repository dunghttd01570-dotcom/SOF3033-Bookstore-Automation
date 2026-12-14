package com.poly.asm.controller;

import com.poly.asm.model.Book;
import com.poly.asm.model.Category;
import com.poly.asm.service.BookService;
import com.poly.asm.service.CartService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@Controller
public class HomeController {

    private final BookService bookService;
    private final CartService cartService;

    public HomeController(BookService bookService, CartService cartService) {
        this.bookService = bookService;
        this.cartService = cartService;
    }

    @GetMapping({"/", "/home"})
    public String index(@RequestParam(name = "keyword", required = false) String keyword,
                        @RequestParam(name = "categoryId", required = false) Long categoryId,
                        Model model) {
        List<Book> books;
        if (keyword != null && !keyword.trim().isEmpty()) {
            books = bookService.search(keyword);
        } else if (categoryId != null) {
            books = bookService.findByCategory(categoryId);
        } else {
            books = bookService.findAll();
        }

        List<Category> categories = bookService.findAllCategories();

        model.addAttribute("books", books);
        model.addAttribute("categories", categories);
        model.addAttribute("selectedCategory", categoryId);
        model.addAttribute("keyword", keyword);
        model.addAttribute("cartCount", cartService.getTotalQuantity());

        return "index";
    }
}
