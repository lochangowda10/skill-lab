package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.WarehouseDTO;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.DuplicateResourceException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.mapper.WarehouseMapper;
import com.warehouse.inventory.repository.WarehouseRepository;
import com.warehouse.inventory.service.WarehouseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class WarehouseServiceImpl implements WarehouseService {

    private final WarehouseRepository warehouseRepository;
    private final WarehouseMapper warehouseMapper;

    @Override
    @Transactional(readOnly = true)
    public List<WarehouseDTO> getAllWarehouses() {
        return warehouseRepository.findAll().stream()
                .map(warehouseMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<WarehouseDTO> getActiveWarehouses() {
        return warehouseRepository.findByActiveTrue().stream()
                .map(warehouseMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<WarehouseDTO> searchWarehouses(String search) {
        return warehouseRepository.searchWarehouses(search).stream()
                .map(warehouseMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public WarehouseDTO getWarehouseById(Long id) {
        Warehouse warehouse = warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", id));
        return warehouseMapper.toDTO(warehouse);
    }

    @Override
    @Transactional(readOnly = true)
    public WarehouseDTO getWarehouseByCode(String code) {
        Warehouse warehouse = warehouseRepository.findByWarehouseCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "code", code));
        return warehouseMapper.toDTO(warehouse);
    }

    @Override
    public WarehouseDTO createWarehouse(WarehouseDTO dto) {
        if (warehouseRepository.existsByWarehouseCode(dto.getWarehouseCode())) {
            throw new DuplicateResourceException("Warehouse code already exists: " + dto.getWarehouseCode());
        }
        Warehouse warehouse = warehouseMapper.toEntity(dto);
        Warehouse saved = warehouseRepository.save(warehouse);
        return warehouseMapper.toDTO(saved);
    }

    @Override
    public WarehouseDTO updateWarehouse(Long id, WarehouseDTO dto) {
        Warehouse warehouse = warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", id));
        if (!warehouse.getWarehouseCode().equals(dto.getWarehouseCode()) && warehouseRepository.existsByWarehouseCode(dto.getWarehouseCode())) {
            throw new DuplicateResourceException("Warehouse code already exists: " + dto.getWarehouseCode());
        }
        warehouseMapper.updateEntity(warehouse, dto);
        Warehouse saved = warehouseRepository.save(warehouse);
        return warehouseMapper.toDTO(saved);
    }

    @Override
    public void deleteWarehouse(Long id) {
        Warehouse warehouse = warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", id));
        warehouseRepository.delete(warehouse);
    }

    @Override
    public void deactivateWarehouse(Long id) {
        Warehouse warehouse = warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", id));
        warehouse.setActive(false);
        warehouseRepository.save(warehouse);
    }
}