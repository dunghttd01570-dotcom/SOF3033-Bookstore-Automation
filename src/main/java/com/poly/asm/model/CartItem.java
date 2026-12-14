package com.poly.asm.model;

public class CartItem {
    private Long bookId;
    private String title;
    private Double price;
    private Integer quantity;
    private String imageUrl;

    public CartItem() {
    }

    public CartItem(Long bookId, String title, Double price, Integer quantity, String imageUrl) {
        this.bookId = bookId;
        this.title = title;
        this.price = price;
        this.quantity = quantity;
        this.imageUrl = imageUrl;
    }

    public Double getSubtotal() {
        if (price == null || quantity == null) {
            return 0.0;
        }
        return price * quantity;
    }

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
