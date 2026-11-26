package com.warehouse.inventory.controller;

import com.warehouse.inventory.dto.StockIssueDTO;
import com.warehouse.inventory.service.StockIssueService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/stock-issues")
@RequiredArgsConstructor
public class StockIssueController {

    private final StockIssueService issueService;

    @GetMapping
    public ResponseEntity<List<StockIssueDTO>> getAllIssues(
            @RequestParam(required = false) Long itemId,
            @RequestParam(required = false) Long warehouseId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {

        if (itemId != null && warehouseId != null) {
            return ResponseEntity.ok(issueService.getIssuesByItemAndWarehouse(itemId, warehouseId));
        }
        if (startDate != null && endDate != null) {
            return ResponseEntity.ok(issueService.getIssuesByDateRange(startDate, endDate));
        }
        return ResponseEntity.ok(issueService.getAllIssues());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StockIssueDTO> getIssueById(@PathVariable Long id) {
        return ResponseEntity.ok(issueService.getIssueById(id));
    }

    @GetMapping("/number/{number}")
    public ResponseEntity<StockIssueDTO> getIssueByNumber(@PathVariable String number) {
        return ResponseEntity.ok(issueService.getIssueByNumber(number));
    }

    @PostMapping
    public ResponseEntity<StockIssueDTO> createIssue(@Valid @RequestBody StockIssueDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(issueService.createIssue(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<StockIssueDTO> updateIssue(@PathVariable Long id, @Valid @RequestBody StockIssueDTO dto) {
        return ResponseEntity.ok(issueService.updateIssue(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long id) {
        issueService.deleteIssue(id);
        return ResponseEntity.noContent().build();
    }
}