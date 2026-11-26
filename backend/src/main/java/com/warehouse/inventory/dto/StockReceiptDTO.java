package com.warehouse.inventory.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockReceiptDTO {
    private Long receiptId;

    @NotBlank(message = "Receipt number is required")
    @Size(max = 30, message = "Receipt number must not exceed 30 characters")
    private String receiptNumber;

    @NotNull(message = "Item ID is required")
    private Long itemId;

    private String itemCode;
    private String itemName;

    @NotNull(message = "Warehouse ID is required")
    private Long warehouseId;

    private String warehouseCode;
    private String warehouseName;

    @NotNull(message = "Receipt date is required")
    private LocalDate receiptDate;

    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
    @Digits(integer = 10, fraction = 3, message = "Quantity must have max 10 integer and 3 decimal digits")
    private BigDecimal quantity;

    @Size(max = 50, message = "Reference number must not exceed 50 characters")
    private String referenceNumber;

    @Size(max = 500, message = "Remarks must not exceed 500 characters")
    private String remarks;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}