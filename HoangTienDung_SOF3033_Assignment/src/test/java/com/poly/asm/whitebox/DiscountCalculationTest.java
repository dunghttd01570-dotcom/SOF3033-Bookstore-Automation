package com.poly.asm.whitebox;

import com.poly.asm.service.DiscountService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Kiểm thử hộp trắng (White-box Testing) theo đề cương FPT Polytechnic SOF3033:
 * 1. Statement Testing (Độ phủ câu lệnh - Statement Coverage 100%)
 * 2. Branch Testing / Decision Testing (Độ phủ nhánh - Branch Coverage 100%)
 */
@DisplayName("Kiểm thử Hộp Trắng - Statement & Branch Coverage (DiscountServiceTest)")
public class DiscountCalculationTest {

    private DiscountService discountService;

    @BeforeEach
    void setUp() {
        discountService = new DiscountService();
    }

    /**
     * Statement Coverage 100%:
     * Cần chạy qua tất cả các dòng lệnh trong hàm calculateDiscount:
     * - Dòng if totalAmount <= 0
     * - Dòng khởi tạo discount = 0
     * - Dòng tính discount = totalAmount * 0.10 khi totalAmount > 500k
     * - Dòng tính discount = discount + 50k khi isMember == true
     * - Dòng kiểm tra discount > totalAmount
     * - Dòng return discount
     */
    @Test
    @DisplayName("WB_ST_01: Statement Coverage - Thực thi toàn bộ câu lệnh thực thi")
    void testStatementCoverage() {
        // Case 1: totalAmount <= 0
        assertEquals(0.0, discountService.calculateDiscount(0.0, false));

        // Case 2: totalAmount > 500k VÀ isMember = true (thực thi cả nhánh A-True và B-True)
        // 600,000 -> 10% = 60,000 + 50,000 = 110,000
        assertEquals(110000.0, discountService.calculateDiscount(600000.0, true));

        // Case 3: totalAmount nhỏ hơn chiết khấu (để phủ nhánh discount > totalAmount)
        // totalAmount = 30,000, isMember = true -> discount = 50,000 > 30,000 -> return 30,000
        assertEquals(30000.0, discountService.calculateDiscount(30000.0, true));
    }

    /**
     * Branch Coverage 100%:
     * Điều kiện A (totalAmount > 500,000):
     *   - Nhánh A1: True  (totalAmount > 500,000)
     *   - Nhánh A2: False (totalAmount <= 500,000)
     * Điều kiện B (isMember):
     *   - Nhánh B1: True  (isMember == true)
     *   - Nhánh B2: False (isMember == false)
     * Điều kiện C (discount > totalAmount):
     *   - Nhánh C1: True
     *   - Nhánh C2: False
     */
    @Test
    @DisplayName("WB_BC_01: Branch Coverage - Nhánh A-True & B-True")
    void testBranch_ATrue_BTrue() {
        // totalAmount = 1,000,000 (> 500k: A-True) và isMember = true (B-True)
        // Discount = 1,000,000 * 0.10 + 50,000 = 150,000 (C-False)
        double discount = discountService.calculateDiscount(1000000.0, true);
        assertEquals(150000.0, discount);
    }

    @Test
    @DisplayName("WB_BC_02: Branch Coverage - Nhánh A-True & B-False")
    void testBranch_ATrue_BFalse() {
        // totalAmount = 1,000,000 (> 500k: A-True) và isMember = false (B-False)
        // Discount = 1,000,000 * 0.10 = 100,000 (C-False)
        double discount = discountService.calculateDiscount(1000000.0, false);
        assertEquals(100000.0, discount);
    }

    @Test
    @DisplayName("WB_BC_03: Branch Coverage - Nhánh A-False & B-True")
    void testBranch_AFalse_BTrue() {
        // totalAmount = 300,000 (<= 500k: A-False) và isMember = true (B-True)
        // Discount = 0 + 50,000 = 50,000 (C-False)
        double discount = discountService.calculateDiscount(300000.0, true);
        assertEquals(50000.0, discount);
    }

    @Test
    @DisplayName("WB_BC_04: Branch Coverage - Nhánh A-False & B-False")
    void testBranch_AFalse_BFalse() {
        // totalAmount = 300,000 (<= 500k: A-False) và isMember = false (B-False)
        // Discount = 0
        double discount = discountService.calculateDiscount(300000.0, false);
        assertEquals(0.0, discount);
    }

    @Test
    @DisplayName("WB_BC_05: Branch Coverage - Nhánh C-True (Discount vượt quá Total)")
    void testBranch_DiscountExceedsTotal() {
        // totalAmount = 20,000 (A-False), isMember = true (B-True)
        // discount = 50,000 > totalAmount (20,000) -> discount = 20,000
        double discount = discountService.calculateDiscount(20000.0, true);
        assertEquals(20000.0, discount);
    }

    @Test
    @DisplayName("WB_TIER_01: Phân nhánh xếp hạng bậc thành viên tích lũy")
    void testCustomerTierEvaluation_AllBranches() {
        assertEquals("PLATINUM", discountService.evaluateCustomerTier(1500));
        assertEquals("GOLD", discountService.evaluateCustomerTier(700));
        assertEquals("SILVER", discountService.evaluateCustomerTier(200));
        assertEquals("STANDARD", discountService.evaluateCustomerTier(50));
        assertThrows(IllegalArgumentException.class, () -> discountService.evaluateCustomerTier(-10));
    }
}
