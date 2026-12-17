import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { Subject, forkJoin, of, catchError, takeUntil } from 'rxjs';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../../core/services/inventory.service';
import { StockTransferService } from '../../core/services/stock-transfer.service';
import { DashboardStats, InventoryBalance, LowStockItem, StockTransfer } from '../../shared/models';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

interface BarMetric {
  label: string;
  sublabel?: string;
  value: number;
  secondaryValue?: number;
  percent: number;
  color: string;
}

interface DonutSlice {
  label: string;
  count: number;
  percent: number;
  color: string;
  dashArray: string;
  dashOffset: number;
}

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
  balances = signal<InventoryBalance[]>([]);
  transfers = signal<StockTransfer[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  displayedColumns = ['itemCode', 'itemName', 'warehouseName', 'currentStock', 'reorderLevel', 'shortage', 'status'];

  warehouseStockBars = computed<BarMetric[]>(() => {
    const map = new Map<string, { name: string; stock: number; receipts: number; issues: number }>();
    for (const b of this.balances()) {
      const key = b.warehouseName || `WH-${b.warehouseId}`;
      const existing = map.get(key) || { name: key, stock: 0, receipts: 0, issues: 0 };
      existing.stock += Number(b.currentStock || 0);
      existing.receipts += Number(b.totalReceipts || 0);
      existing.issues += Number(b.totalIssues || 0);
      map.set(key, existing);
    }
    const rows = Array.from(map.values()).sort((a, b) => b.stock - a.stock);
    const max = Math.max(...rows.map(r => r.stock), 1);
    const colors = ['#3f51b5', '#00897b', '#fb8c00', '#8e24aa', '#1e88e5'];
    return rows.map((r, idx) => ({
      label: r.name,
      sublabel: `+${Math.round(r.receipts)} in / -${Math.round(r.issues)} out`,
      value: Math.round(r.stock),
      percent: Math.max(4, Math.round((r.stock / max) * 100)),
      color: colors[idx % colors.length]
    }));
  });

  topItemsBars = computed<BarMetric[]>(() => {
    const map = new Map<string, { name: string; stock: number; reorder: number }>();
    for (const b of this.balances()) {
      const key = b.itemCode || b.itemName;
      const existing = map.get(key) || { name: `${b.itemCode} · ${b.itemName}`, stock: 0, reorder: Number(b.reorderLevel || 0) };
      existing.stock += Number(b.currentStock || 0);
      map.set(key, existing);
    }
    const rows = Array.from(map.values()).sort((a, b) => b.stock - a.stock).slice(0, 6);
    const max = Math.max(...rows.map(r => r.stock), 1);
    return rows.map(r => ({
      label: r.name,
      sublabel: `Reorder: ${r.reorder}`,
      value: Math.round(r.stock),
      secondaryValue: r.reorder,
      percent: Math.max(4, Math.round((r.stock / max) * 100)),
      color: r.stock <= r.reorder ? '#e53935' : '#3f51b5'
    }));
  });

  movementVolumeBars = computed<BarMetric[]>(() => {
    let receipts = 0;
    let issues = 0;
    let transfersIn = 0;
    for (const b of this.balances()) {
      receipts += Number(b.totalReceipts || 0);
      issues += Number(b.totalIssues || 0);
      transfersIn += Number(b.totalTransfersIn || 0);
    }
    const max = Math.max(receipts, issues, transfersIn, 1);
    return [
      { label: 'Total Receipts (GRN)', value: Math.round(receipts), percent: Math.round((receipts / max) * 100), color: '#2e7d32' },
      { label: 'Total Issues', value: Math.round(issues), percent: Math.round((issues / max) * 100), color: '#ef6c00' },
      { label: 'Completed Transfers', value: Math.round(transfersIn), percent: Math.round((transfersIn / max) * 100), color: '#1565c0' }
    ];
  });

  transferStatusBars = computed<BarMetric[]>(() => {
    const counts: Record<string, number> = { PENDING: 0, IN_TRANSIT: 0, COMPLETED: 0, CANCELLED: 0 };
    for (const t of this.transfers()) {
      counts[t.status] = (counts[t.status] || 0) + 1;
    }
    const max = Math.max(...Object.values(counts), 1);
    return [
      { label: 'Completed', value: counts['COMPLETED'], percent: Math.round((counts['COMPLETED'] / max) * 100), color: '#2e7d32' },
      { label: 'Pending', value: counts['PENDING'], percent: Math.round((counts['PENDING'] / max) * 100), color: '#fb8c00' },
      { label: 'In Transit', value: counts['IN_TRANSIT'], percent: Math.round((counts['IN_TRANSIT'] / max) * 100), color: '#1976d2' },
      { label: 'Cancelled', value: counts['CANCELLED'], percent: Math.round((counts['CANCELLED'] / max) * 100), color: '#d32f2f' }
    ];
  });

  stockHealthDonut = computed<{ total: number; slices: DonutSlice[] }>(() => {
    const list = this.balances();
    const outOfStock = list.filter(b => Number(b.currentStock) <= 0).length;
    const lowStock = list.filter(b => Number(b.currentStock) > 0 && b.isLowStock).length;
    const healthy = list.filter(b => Number(b.currentStock) > 0 && !b.isLowStock).length;
    const total = list.length;
    const circumference = 2 * Math.PI * 52; // r = 52 => ~326.73

    const segments = [
      { label: 'Healthy Stock', count: healthy, color: '#43a047' },
      { label: 'Low Stock', count: lowStock, color: '#fb8c00' },
      { label: 'Out of Stock', count: outOfStock, color: '#e53935' }
    ];

    let offset = 0;
    const slices: DonutSlice[] = segments.map(seg => {
      const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
      const len = total > 0 ? (seg.count / total) * circumference : 0;
      const slice: DonutSlice = {
        label: seg.label,
        count: seg.count,
        percent: pct,
        color: seg.color,
        dashArray: `${len.toFixed(2)} ${circumference.toFixed(2)}`,
        dashOffset: -offset
      };
      offset += len;
      return slice;
    });

    return { total, slices };
  });

  constructor(
    private inventoryService: InventoryService,
    private transferService: StockTransferService
  ) {}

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

    forkJoin({
      stats: this.inventoryService.getDashboardStats(),
      lowStock: this.inventoryService.getLowStock().pipe(catchError(() => of([] as LowStockItem[]))),
      balances: this.inventoryService.getBalances().pipe(catchError(() => of([] as InventoryBalance[]))),
      transfers: this.transferService.getAll().pipe(catchError(() => of(null)))
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ stats, lowStock, balances, transfers }) => {
          this.stats.set(stats);
          this.lowStockItems.set(lowStock);
          this.balances.set(balances);
          this.transfers.set(transfers ? transfers.content : []);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Unable to reach backend API (/api). Start the Spring Boot server or configure the Vercel backend proxy.');
          this.loading.set(false);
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