package com.warehouse.inventory.controller;

import com.warehouse.inventory.dto.StockReceiptDTO;
import com.warehouse.inventory.service.StockReceiptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/stock-receipts")
@RequiredArgsConstructor
public class StockReceiptController {

    private final StockReceiptService receiptService;

    @GetMapping
    public ResponseEntity<List<StockReceiptDTO>> getAllReceipts(
            @RequestParam(required = false) Long itemId,
            @RequestParam(required = false) Long warehouseId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {

        if (itemId != null && warehouseId != null) {
            return ResponseEntity.ok(receiptService.getReceiptsByItemAndWarehouse(itemId, warehouseId));
        }
        if (startDate != null && endDate != null) {
            return ResponseEntity.ok(receiptService.getReceiptsByDateRange(startDate, endDate));
        }
        return ResponseEntity.ok(receiptService.getAllReceipts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StockReceiptDTO> getReceiptById(@PathVariable Long id) {
        return ResponseEntity.ok(receiptService.getReceiptById(id));
    }

    @GetMapping("/number/{number}")
    public ResponseEntity<StockReceiptDTO> getReceiptByNumber(@PathVariable String number) {
        return ResponseEntity.ok(receiptService.getReceiptByNumber(number));
    }

    @PostMapping
    public ResponseEntity<StockReceiptDTO> createReceipt(@Valid @RequestBody StockReceiptDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(receiptService.createReceipt(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<StockReceiptDTO> updateReceipt(@PathVariable Long id, @Valid @RequestBody StockReceiptDTO dto) {
        return ResponseEntity.ok(receiptService.updateReceipt(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReceipt(@PathVariable Long id) {
        receiptService.deleteReceipt(id);
        return ResponseEntity.noContent().build();
    }
}