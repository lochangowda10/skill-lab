package com.warehouse.inventory.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "stock_issues", uniqueConstraints = {
    @UniqueConstraint(name = "uk_issue_number", columnNames = "issue_number")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockIssue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "issue_id")
    private Long issueId;

    @NotBlank(message = "Issue number is required")
    @Size(max = 30, message = "Issue number must not exceed 30 characters")
    @Column(name = "issue_number", nullable = false, length = 30, unique = true)
    private String issueNumber;

    @NotNull(message = "Item is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @NotNull(message = "Warehouse is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "warehouse_id", nullable = false)
    private Warehouse warehouse;

    @NotNull(message = "Issue date is required")
    @Column(name = "issue_date", nullable = false)
    private LocalDate issueDate;

    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
    @Digits(integer = 10, fraction = 3, message = "Quantity must have max 10 integer and 3 decimal digits")
    @Column(name = "quantity", nullable = false, precision = 13, scale = 3)
    private BigDecimal quantity;

    @NotBlank(message = "Issued to is required")
    @Size(max = 100, message = "Issued to must not exceed 100 characters")
    @Column(name = "issued_to", nullable = false, length = 100)
    private String issuedTo;

    @NotBlank(message = "Purpose is required")
    @Size(max = 200, message = "Purpose must not exceed 200 characters")
    @Column(name = "purpose", nullable = false, length = 200)
    private String purpose;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}