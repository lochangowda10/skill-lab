package com.warehouse.inventory.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LowStockItemDTO {
    private Long itemId;
    private String itemCode;
    private String itemName;
    private Long warehouseId;
    private String warehouseCode;
    private String warehouseName;
    private BigDecimal currentStock;
    private Integer reorderLevel;
    private BigDecimal shortage;
}