package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.Warehouse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WarehouseRepository extends JpaRepository<Warehouse, Long> {
    Optional<Warehouse> findByWarehouseCode(String warehouseCode);
    boolean existsByWarehouseCode(String warehouseCode);
    List<Warehouse> findByActiveTrue();
    long countByActiveTrue();

    @Query("SELECT w FROM Warehouse w WHERE w.active = true AND (w.warehouseName LIKE %:search% OR w.warehouseCode LIKE %:search% OR w.city LIKE %:search%)")
    List<Warehouse> searchWarehouses(@Param("search") String search);
}