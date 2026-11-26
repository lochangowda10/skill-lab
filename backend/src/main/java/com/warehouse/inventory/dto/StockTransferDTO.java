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
public class StockTransferDTO {
    private Long transferId;

    @NotBlank(message = "Transfer number is required")
    @Size(max = 30, message = "Transfer number must not exceed 30 characters")
    private String transferNumber;

    @NotNull(message = "Item ID is required")
    private Long itemId;

    private String itemCode;
    private String itemName;

    @NotNull(message = "Source warehouse ID is required")
    private Long fromWarehouseId;

    private String fromWarehouseCode;
    private String fromWarehouseName;

    @NotNull(message = "Destination warehouse ID is required")
    private Long toWarehouseId;

    private String toWarehouseCode;
    private String toWarehouseName;

    @NotNull(message = "Transfer date is required")
    private LocalDate transferDate;

    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
    @Digits(integer = 10, fraction = 3, message = "Quantity must have max 10 integer and 3 decimal digits")
    private BigDecimal quantity;

    private String status = "PENDING";

    @Size(max = 500, message = "Remarks must not exceed 500 characters")
    private String remarks;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}