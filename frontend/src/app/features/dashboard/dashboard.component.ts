import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../../core/services/inventory.service';
import { DashboardStats, LowStockItem } from '../../shared/models';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatButtonModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  stats = signal<DashboardStats | null>(null);
  lowStockItems = signal<LowStockItem[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  displayedColumns = ['itemCode', 'itemName', 'warehouseName', 'currentStock', 'reorderLevel', 'shortage', 'status'];

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDashboardData(): void {
    this.loading.set(true);
    this.error.set(null);

    this.inventoryService.getDashboardStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (stats) => {
          this.stats.set(stats);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Failed to load dashboard statistics');
          this.loading.set(false);
        }
      });

    this.inventoryService.getLowStock()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (items) => {
          this.lowStockItems.set(items);
        },
        error: (err) => {
          console.error('Failed to load low stock items:', err);
        }
      });
  }

  getStatCardConfig() {
    return [
      { label: 'Total Items', value: this.stats()?.totalItems ?? 0, icon: 'inventory_2', color: 'primary' },
      { label: 'Total Warehouses', value: this.stats()?.totalWarehouses ?? 0, icon: 'warehouse', color: 'accent' },
      { label: 'Receipts', value: this.stats()?.totalReceipts ?? 0, icon: 'receipt_long', color: 'primary' },
      { label: 'Issues', value: this.stats()?.totalIssues ?? 0, icon: 'inventory', color: 'accent' },
      { label: 'Transfers', value: this.stats()?.totalTransfers ?? 0, icon: 'swap_horiz', color: 'primary' },
      { label: 'Pending Transfers', value: this.stats()?.pendingTransfers ?? 0, icon: 'hourglass_empty', color: 'warn' },
      { label: 'Low Stock Items', value: this.stats()?.lowStockItems ?? 0, icon: 'warning', color: 'warn' }
    ];
  }
}
