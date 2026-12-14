package com.poly.asm.service;

import org.springframework.stereotype.Service;

/**
 * Service tính chiết khấu / giảm giá dựa trên tổng tiền và tư cách thành viên.
 * Dùng làm mục tiêu White-box Statement Testing và Branch Testing theo chuẩn đề cương FPT Polytechnic SOF3033.
 */
@Service
public class DiscountService {

    /**
     * Tính toán giảm giá:
     * - Điều kiện 1: Nếu tổng tiền > 500,000 VNĐ -> giảm 10%
     * - Điều kiện 2: Nếu khách hàng là thành viên (isMember == true) -> giảm thêm 50,000 VNĐ
     * - Giảm giá tối đa không vượt quá tổng tiền
     */
    public double calculateDiscount(double totalAmount, boolean isMember) {
        if (totalAmount <= 0) {
            return 0.0;
        }

        double discount = 0.0; // Câu lệnh 1

        if (totalAmount > 500000.0) { // Điều kiện A
            discount = totalAmount * 0.10; // Nhánh A-True
        }
        // Nhánh A-False bỏ qua

        if (isMember) { // Điều kiện B
            discount = discount + 50000.0; // Nhánh B-True
        }
        // Nhánh B-False bỏ qua

        if (discount > totalAmount) {
            discount = totalAmount;
        }

        return discount; // Câu lệnh kết thúc
    }

    /**
     * Đánh giá xếp loại khách hàng dựa trên điểm tích lũy:
     * Statement & Branch Coverage
     */
    public String evaluateCustomerTier(int points) {
        if (points < 0) {
            throw new IllegalArgumentException("Điểm tích lũy không được âm");
        }

        String tier;
        if (points >= 1000) {
            tier = "PLATINUM";
        } else if (points >= 500) {
            tier = "GOLD";
        } else if (points >= 100) {
            tier = "SILVER";
        } else {
            tier = "STANDARD";
        }

        return tier;
    }
}
