package com.poly.asm.service;

import com.poly.asm.model.Book;
import com.poly.asm.model.CartItem;
import org.springframework.stereotype.Service;
import org.springframework.web.context.annotation.SessionScope;

import java.util.*;

@Service
@SessionScope
public class CartService {

    private final Map<Long, CartItem> items = new LinkedHashMap<>();

    public void addItem(Book book, int quantity) {
        if (book == null || book.getId() == null) {
            throw new IllegalArgumentException("Sách không hợp lệ");
        }
        if (quantity <= 0) {
            throw new IllegalArgumentException("Số lượng thêm vào giỏ phải lớn hơn 0");
        }

        CartItem item = items.get(book.getId());
        if (item == null) {
            item = new CartItem(book.getId(), book.getTitle(), book.getPrice(), quantity, book.getImageUrl());
            items.put(book.getId(), item);
        } else {
            item.setQuantity(item.getQuantity() + quantity);
        }
    }

    public void updateQuantity(Long bookId, int quantity) {
        if (!items.containsKey(bookId)) {
            throw new IllegalArgumentException("Sản phẩm không có trong giỏ hàng");
        }
        if (quantity <= 0) {
            items.remove(bookId);
        } else {
            items.get(bookId).setQuantity(quantity);
        }
    }

    public void removeItem(Long bookId) {
        items.remove(bookId);
    }

    public void clear() {
        items.clear();
    }

    public Collection<CartItem> getItems() {
        return items.values();
    }

    public int getTotalQuantity() {
        return items.values().stream().mapToInt(CartItem::getQuantity).sum();
    }

    public double getTotalAmount() {
        return items.values().stream().mapToDouble(CartItem::getSubtotal).sum();
    }
}
