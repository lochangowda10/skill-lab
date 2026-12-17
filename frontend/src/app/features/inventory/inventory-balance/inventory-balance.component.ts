import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../../../core/services/inventory.service';
import { WarehouseService } from '../../../core/services/warehouse.service';
import { InventoryBalance, Warehouse, PaginatedResponse, SearchParams } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-inventory-balance',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatChipsModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './inventory-balance.component.html',
  styleUrl: './inventory-balance.component.scss'
})
export class InventoryBalanceComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  displayedColumns = ['itemCode', 'itemName', 'warehouseName', 'currentStock', 'totalReceipts', 'totalIssues', 'totalTransfersIn', 'totalTransfersOut', 'reorderLevel', 'status'];
  private allBalances: InventoryBalance[] = [];
  dataSource = signal<InventoryBalance[]>([]);

  loading = signal(false);
  statusFilter = signal<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');
  searchControl = new FormControl('');
  warehouseFilter = new FormControl<number | ''>('');

  warehouses = signal<Warehouse[]>([]);
  warehousesLoading = false;

  constructor(
    private inventoryService: InventoryService,
    private warehouseService: WarehouseService
  ) {}

  ngOnInit(): void {
    this.loadWarehouses();
    this.loadInventory();

    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.applySearchFilter();
      });

    this.warehouseFilter.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadInventory();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadWarehouses(): void {
    this.warehousesLoading = true;
    const filters: SearchParams = { page: 0, size: 1000 };

    this.warehouseService.getActive(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<Warehouse>) => {
          this.warehouses.set(response.content);
          this.warehousesLoading = false;
        },
        error: () => {
          this.warehousesLoading = false;
        }
      });
  }

  loadInventory(): void {
    this.loading.set(true);

    const warehouseId = this.warehouseFilter.value === '' || this.warehouseFilter.value === null ? undefined : this.warehouseFilter.value;

    this.inventoryService.getBalances(warehouseId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (balances: InventoryBalance[]) => {
          this.allBalances = balances;
          this.applySearchFilter();
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
        }
      });
  }

  setStatusFilter(status: 'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'): void {
    this.statusFilter.set(status);
    this.applySearchFilter();
  }

  getSummaryCounts() {
    const all = this.allBalances;
    return {
      total: all.length,
      inStock: all.filter(b => b.currentStock > 0 && !b.isLowStock).length,
      lowStock: all.filter(b => b.currentStock > 0 && b.isLowStock).length,
      outOfStock: all.filter(b => b.currentStock <= 0).length
    };
  }

  private applySearchFilter(): void {
    const term = this.searchControl.value?.trim().toLowerCase();
    const status = this.statusFilter();
    this.dataSource.set(
      this.allBalances.filter(b => {
        if (status === 'IN_STOCK' && !(b.currentStock > 0 && !b.isLowStock)) return false;
        if (status === 'LOW_STOCK' && !(b.currentStock > 0 && b.isLowStock)) return false;
        if (status === 'OUT_OF_STOCK' && !(b.currentStock <= 0)) return false;
        if (!term) return true;
        return (
          b.itemCode?.toLowerCase().includes(term) ||
          b.itemName?.toLowerCase().includes(term) ||
          b.warehouseName?.toLowerCase().includes(term)
        );
      })
    );
  }

  onRefresh(): void {
    this.loadInventory();
  }

  getStockStatus(balance: InventoryBalance): { class: string; label: string } {
    if (balance.currentStock <= 0) {
      return { class: 'status-out-of-stock', label: 'Out of Stock' };
    } else if (balance.isLowStock) {
      return { class: 'status-low-stock', label: 'Low Stock' };
    }
    return { class: 'status-in-stock', label: 'In Stock' };
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat().format(value);
  }

  trackByBalance(index: number, balance: InventoryBalance): string {
    return `${balance.itemId}-${balance.warehouseId}`;
  }
}