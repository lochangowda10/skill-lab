package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.WarehouseDTO;
import java.util.List;

public interface WarehouseService {
    List<WarehouseDTO> getAllWarehouses();
    List<WarehouseDTO> getActiveWarehouses();
    List<WarehouseDTO> searchWarehouses(String search);
    WarehouseDTO getWarehouseById(Long id);
    WarehouseDTO getWarehouseByCode(String code);
    WarehouseDTO createWarehouse(WarehouseDTO dto);
    WarehouseDTO updateWarehouse(Long id, WarehouseDTO dto);
    void deleteWarehouse(Long id);
    void deactivateWarehouse(Long id);
}