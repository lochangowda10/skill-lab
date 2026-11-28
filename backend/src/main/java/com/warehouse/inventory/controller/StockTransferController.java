package com.warehouse.inventory.controller;

import com.warehouse.inventory.dto.StockTransferDTO;
import com.warehouse.inventory.entity.StockTransfer;
import com.warehouse.inventory.exception.BusinessRuleException;
import com.warehouse.inventory.service.StockTransferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/stock-transfers")
@RequiredArgsConstructor
public class StockTransferController {

    private final StockTransferService transferService;

    @GetMapping
    public ResponseEntity<List<StockTransferDTO>> getAllTransfers(
            @RequestParam(required = false) Long itemId,
            @RequestParam(required = false) Long fromWarehouseId,
            @RequestParam(required = false) Long toWarehouseId,
            @RequestParam(required = false) String status) {

        if (itemId != null && fromWarehouseId != null) {
            return ResponseEntity.ok(transferService.getTransfersByItemAndFromWarehouse(itemId, fromWarehouseId));
        }
        if (itemId != null && toWarehouseId != null) {
            return ResponseEntity.ok(transferService.getTransfersByItemAndToWarehouse(itemId, toWarehouseId));
        }
        if (status != null && !status.isBlank()) {
            try {
                return ResponseEntity.ok(transferService.getTransfersByStatus(
                        StockTransfer.TransferStatus.valueOf(status.trim().toUpperCase())));
            } catch (IllegalArgumentException ex) {
                throw new BusinessRuleException("Invalid transfer status: " + status);
            }
        }
        return ResponseEntity.ok(transferService.getAllTransfers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StockTransferDTO> getTransferById(@PathVariable Long id) {
        return ResponseEntity.ok(transferService.getTransferById(id));
    }

    @GetMapping("/number/{number}")
    public ResponseEntity<StockTransferDTO> getTransferByNumber(@PathVariable String number) {
        return ResponseEntity.ok(transferService.getTransferByNumber(number));
    }

    @PostMapping
    public ResponseEntity<StockTransferDTO> createTransfer(@Valid @RequestBody StockTransferDTO dto) {
        return ResponseEntity.status(201).body(transferService.createTransfer(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<StockTransferDTO> updateTransfer(@PathVariable Long id, @Valid @RequestBody StockTransferDTO dto) {
        return ResponseEntity.ok(transferService.updateTransfer(id, dto));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<StockTransferDTO> completeTransfer(@PathVariable Long id) {
        return ResponseEntity.ok(transferService.completeTransfer(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransfer(@PathVariable Long id) {
        transferService.deleteTransfer(id);
        return ResponseEntity.noContent().build();
    }
}