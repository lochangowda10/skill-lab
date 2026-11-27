package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.StockReceipt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface StockReceiptRepository extends JpaRepository<StockReceipt, Long> {
    Optional<StockReceipt> findByReceiptNumber(String receiptNumber);
    boolean existsByReceiptNumber(String receiptNumber);
    List<StockReceipt> findByItem_ItemIdAndWarehouse_WarehouseId(Long itemId, Long warehouseId);
    List<StockReceipt> findByReceiptDateBetween(LocalDate startDate, LocalDate endDate);
    List<StockReceipt> findByWarehouse_WarehouseId(Long warehouseId);

    @Query("SELECT SUM(r.quantity) FROM StockReceipt r WHERE r.item.itemId = :itemId AND r.warehouse.warehouseId = :warehouseId")
    BigDecimal getTotalReceiptsByItemAndWarehouse(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId);
}