package com.warehouse.inventory.controller;

import com.warehouse.inventory.dto.ItemDTO;
import com.warehouse.inventory.dto.PageResponseDTO;
import com.warehouse.inventory.service.ItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;

    @GetMapping
    public ResponseEntity<?> getAllItems(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String sort) {
        if (search != null && !search.isBlank()) {
            if (page >= 0 && size > 0) {
                return ResponseEntity.ok(itemService.searchItems(search, page, size, sort));
            }
            return ResponseEntity.ok(itemService.searchItems(search));
        }
        if (page >= 0 && size > 0) {
            return ResponseEntity.ok(itemService.getAllItems(page, size, sort));
        }
        return ResponseEntity.ok(itemService.getAllItems());
    }

    @GetMapping("/active")
    public ResponseEntity<List<ItemDTO>> getActiveItems() {
        return ResponseEntity.ok(itemService.getActiveItems());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ItemDTO> getItemById(@PathVariable Long id) {
        return ResponseEntity.ok(itemService.getItemById(id));
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<ItemDTO> getItemByCode(@PathVariable String code) {
        return ResponseEntity.ok(itemService.getItemByCode(code));
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponseDTO<ItemDTO>> searchItemsPaginated(
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String sort) {
        return ResponseEntity.ok(itemService.searchItems(q, page, size, sort));
    }

    @PostMapping
    public ResponseEntity<ItemDTO> createItem(@Valid @RequestBody ItemDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(itemService.createItem(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ItemDTO> updateItem(@PathVariable Long id, @Valid @RequestBody ItemDTO dto) {
        return ResponseEntity.ok(itemService.updateItem(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
        itemService.deleteItem(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<Void> deactivateItem(@PathVariable Long id) {
        itemService.deactivateItem(id);
        return ResponseEntity.noContent().build();
    }
}