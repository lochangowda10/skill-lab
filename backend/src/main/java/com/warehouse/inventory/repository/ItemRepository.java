package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.Item;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {
    Optional<Item> findByItemCode(String itemCode);
    boolean existsByItemCode(String itemCode);
    List<Item> findByActiveTrue();
    long countByActiveTrue();
    List<Item> findByCategory(String category);

    @Query("SELECT i FROM Item i WHERE i.active = true AND (LOWER(i.itemName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(i.itemCode) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(COALESCE(i.category, '')) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<Item> searchItems(@Param("search") String search);

    @Query("SELECT i FROM Item i WHERE i.active = true AND (LOWER(i.itemName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(i.itemCode) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(COALESCE(i.category, '')) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Item> searchItems(@Param("search") String search, Pageable pageable);
}