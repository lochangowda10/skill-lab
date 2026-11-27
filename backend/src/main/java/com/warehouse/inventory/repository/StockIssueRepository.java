package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.StockIssue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface StockIssueRepository extends JpaRepository<StockIssue, Long> {
    Optional<StockIssue> findByIssueNumber(String issueNumber);
    boolean existsByIssueNumber(String issueNumber);
    List<StockIssue> findByItem_ItemIdAndWarehouse_WarehouseId(Long itemId, Long warehouseId);
    List<StockIssue> findByIssueDateBetween(LocalDate startDate, LocalDate endDate);
    List<StockIssue> findByWarehouse_WarehouseId(Long warehouseId);

    @Query("SELECT SUM(i.quantity) FROM StockIssue i WHERE i.item.itemId = :itemId AND i.warehouse.warehouseId = :warehouseId")
    BigDecimal getTotalIssuesByItemAndWarehouse(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId);
}