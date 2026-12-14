package com.poly.asm.controller;

import com.poly.asm.model.Book;
import com.poly.asm.service.BookService;
import com.poly.asm.service.CartService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.Optional;

@Controller
@RequestMapping("/cart")
public class CartController {

    private final CartService cartService;
    private final BookService bookService;

    public CartController(CartService cartService, BookService bookService) {
        this.cartService = cartService;
        this.bookService = bookService;
    }

    @GetMapping
    public String viewCart(Model model) {
        model.addAttribute("cartItems", cartService.getItems());
        model.addAttribute("totalAmount", cartService.getTotalAmount());
        model.addAttribute("totalQuantity", cartService.getTotalQuantity());
        return "cart";
    }

    @PostMapping("/add")
    public String addToCart(@RequestParam("bookId") Long bookId,
                            @RequestParam(name = "quantity", defaultValue = "1") int quantity,
                            RedirectAttributes redirectAttributes) {
        Optional<Book> bookOpt = bookService.findById(bookId);
        if (bookOpt.isPresent()) {
            cartService.addItem(bookOpt.get(), quantity);
            redirectAttributes.addFlashAttribute("successMessage", "Đã thêm sách vào giỏ hàng!");
        } else {
            redirectAttributes.addFlashAttribute("errorMessage", "Không tìm thấy sách!");
        }
        return "redirect:/";
    }

    @PostMapping("/update")
    public String updateCart(@RequestParam("bookId") Long bookId,
                             @RequestParam("quantity") int quantity) {
        cartService.updateQuantity(bookId, quantity);
        return "redirect:/cart";
    }

    @GetMapping("/remove/{bookId}")
    public String removeFromCart(@PathVariable("bookId") Long bookId,
                                 RedirectAttributes redirectAttributes) {
        cartService.removeItem(bookId);
        redirectAttributes.addFlashAttribute("successMessage", "Đã xóa sản phẩm khỏi giỏ hàng");
        return "redirect:/cart";
    }

    @GetMapping("/clear")
    public String clearCart(RedirectAttributes redirectAttributes) {
        cartService.clear();
        redirectAttributes.addFlashAttribute("successMessage", "Đã làm trống giỏ hàng");
        return "redirect:/cart";
    }
}
