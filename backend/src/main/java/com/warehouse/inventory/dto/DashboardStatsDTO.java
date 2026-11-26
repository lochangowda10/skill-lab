package com.warehouse.inventory.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDTO {
    private Long totalItems;
    private Long totalWarehouses;
    private Long totalReceipts;
    private Long totalIssues;
    private Long totalTransfers;
    private Long pendingTransfers;
    private Long lowStockItems;
    private Double totalStockValue;
}