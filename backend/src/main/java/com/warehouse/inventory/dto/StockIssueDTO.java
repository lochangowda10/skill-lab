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
public class StockIssueDTO {
    private Long issueId;

    @NotBlank(message = "Issue number is required")
    @Size(max = 30, message = "Issue number must not exceed 30 characters")
    private String issueNumber;

    @NotNull(message = "Item ID is required")
    private Long itemId;

    private String itemCode;
    private String itemName;

    @NotNull(message = "Warehouse ID is required")
    private Long warehouseId;

    private String warehouseCode;
    private String warehouseName;

    @NotNull(message = "Issue date is required")
    private LocalDate issueDate;

    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
    @Digits(integer = 10, fraction = 3, message = "Quantity must have max 10 integer and 3 decimal digits")
    private BigDecimal quantity;

    @NotBlank(message = "Issued to is required")
    @Size(max = 100, message = "Issued to must not exceed 100 characters")
    private String issuedTo;

    @NotBlank(message = "Purpose is required")
    @Size(max = 200, message = "Purpose must not exceed 200 characters")
    private String purpose;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}