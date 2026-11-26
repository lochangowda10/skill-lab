package com.warehouse.inventory.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventoryBalanceDTO {
    private Long itemId;
    private String itemCode;
    private String itemName;
    private String unit;
    private Long warehouseId;
    private String warehouseCode;
    private String warehouseName;
    private BigDecimal totalReceipts = BigDecimal.ZERO;
    private BigDecimal totalIssues = BigDecimal.ZERO;
    private BigDecimal totalTransfersIn = BigDecimal.ZERO;
    private BigDecimal totalTransfersOut = BigDecimal.ZERO;
    private BigDecimal currentStock = BigDecimal.ZERO;
    private Integer reorderLevel;
    private Boolean isLowStock = false;
}