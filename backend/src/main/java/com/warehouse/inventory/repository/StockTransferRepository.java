package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.StockTransfer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface StockTransferRepository extends JpaRepository<StockTransfer, Long> {
    Optional<StockTransfer> findByTransferNumber(String transferNumber);
    boolean existsByTransferNumber(String transferNumber);
    List<StockTransfer> findByItem_ItemIdAndFromWarehouse_WarehouseId(Long itemId, Long warehouseId);
    List<StockTransfer> findByItem_ItemIdAndToWarehouse_WarehouseId(Long itemId, Long warehouseId);
    List<StockTransfer> findByTransferDateBetween(LocalDate startDate, LocalDate endDate);
    List<StockTransfer> findByStatus(StockTransfer.TransferStatus status);
    long countByStatus(StockTransfer.TransferStatus status);
    List<StockTransfer> findByFromWarehouse_WarehouseId(Long warehouseId);
    List<StockTransfer> findByToWarehouse_WarehouseId(Long warehouseId);

    @Query("SELECT SUM(t.quantity) FROM StockTransfer t WHERE t.item.itemId = :itemId AND t.fromWarehouse.warehouseId = :warehouseId AND t.status = 'COMPLETED'")
    BigDecimal getTotalTransfersOutByItemAndWarehouse(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId);

    @Query("SELECT SUM(t.quantity) FROM StockTransfer t WHERE t.item.itemId = :itemId AND t.toWarehouse.warehouseId = :warehouseId AND t.status = 'COMPLETED'")
    BigDecimal getTotalTransfersInByItemAndWarehouse(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId);
}