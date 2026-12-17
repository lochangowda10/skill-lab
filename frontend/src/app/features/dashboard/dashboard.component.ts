import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { Subject, forkJoin, of, catchError, takeUntil } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../../core/services/inventory.service';
import { WarehouseService } from '../../core/services/warehouse.service';
import { StockReceiptService } from '../../core/services/stock-receipt.service';
import { StockIssueService } from '../../core/services/stock-issue.service';
import { StockTransferService } from '../../core/services/stock-transfer.service';
import { DashboardStats, InventoryBalance, LowStockItem, StockIssue, StockReceipt, StockTransfer, Warehouse } from '../../shared/models';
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

interface RecentMovement {
  type: 'RECEIPT' | 'ISSUE' | 'TRANSFER';
  number: string;
  itemName: string;
  detail: string;
  quantity: number;
  date: string;
  route: string[];
  status?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatTooltipModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  stats = signal<DashboardStats | null>(null);
  warehouses = signal<Warehouse[]>([]);
  lowStockItems = signal<LowStockItem[]>([]);
  balances = signal<InventoryBalance[]>([]);
  receipts = signal<StockReceipt[]>([]);
  issues = signal<StockIssue[]>([]);
  transfers = signal<StockTransfer[]>([]);

  selectedWarehouseId = signal<number | null>(null);
  lowStockQuery = signal<string>('');
  loading = signal(true);
  error = signal<string | null>(null);

  displayedColumns = ['itemCode', 'itemName', 'warehouseName', 'currentStock', 'reorderLevel', 'shortage', 'status'];

  filteredBalances = computed<InventoryBalance[]>(() => {
    const whId = this.selectedWarehouseId();
    const list = this.balances();
    return whId ? list.filter(b => b.warehouseId === whId) : list;
  });

  filteredLowStockItems = computed<LowStockItem[]>(() => {
    const whId = this.selectedWarehouseId();
    const q = this.lowStockQuery().trim().toLowerCase();
    return this.lowStockItems().filter(item => {
      if (whId && item.warehouseId !== whId) return false;
      if (!q) return true;
      return (
        item.itemCode?.toLowerCase().includes(q) ||
        item.itemName?.toLowerCase().includes(q) ||
        item.warehouseName?.toLowerCase().includes(q)
      );
    });
  });

  filteredTransfers = computed<StockTransfer[]>(() => {
    const whId = this.selectedWarehouseId();
    const list = this.transfers();
    return whId ? list.filter(t => t.fromWarehouseId === whId || t.toWarehouseId === whId) : list;
  });

  warehouseStockBars = computed<BarMetric[]>(() => {
    const map = new Map<string, { name: string; stock: number; receipts: number; issues: number }>();
    for (const b of this.filteredBalances()) {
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
    for (const b of this.filteredBalances()) {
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
    for (const b of this.filteredBalances()) {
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
    for (const t of this.filteredTransfers()) {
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
    const list = this.filteredBalances();
    const outOfStock = list.filter(b => Number(b.currentStock) <= 0).length;
    const lowStock = list.filter(b => Number(b.currentStock) > 0 && b.isLowStock).length;
    const healthy = list.filter(b => Number(b.currentStock) > 0 && !b.isLowStock).length;
    const total = list.length;
    const circumference = 2 * Math.PI * 52;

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

  recentMovements = computed<RecentMovement[]>(() => {
    const whId = this.selectedWarehouseId();
    const items: RecentMovement[] = [];

    for (const r of this.receipts()) {
      if (whId && r.warehouseId !== whId) continue;
      items.push({
        type: 'RECEIPT',
        number: r.receiptNumber,
        itemName: r.itemName || `Item #${r.itemId}`,
        detail: `To ${r.warehouseName || 'WH-' + r.warehouseId}`,
        quantity: Number(r.quantity),
        date: r.receiptDate,
        route: ['/receipts', String(r.receiptId)]
      });
    }
    for (const i of this.issues()) {
      if (whId && i.warehouseId !== whId) continue;
      items.push({
        type: 'ISSUE',
        number: i.issueNumber,
        itemName: i.itemName || `Item #${i.itemId}`,
        detail: `${i.warehouseName || 'WH-' + i.warehouseId} → ${i.issuedTo}`,
        quantity: Number(i.quantity),
        date: i.issueDate,
        route: ['/issues', String(i.issueId)]
      });
    }
    for (const t of this.transfers()) {
      if (whId && t.fromWarehouseId !== whId && t.toWarehouseId !== whId) continue;
      items.push({
        type: 'TRANSFER',
        number: t.transferNumber,
        itemName: t.itemName || `Item #${t.itemId}`,
        detail: `${t.fromWarehouseName || 'WH-' + t.fromWarehouseId} → ${t.toWarehouseName || 'WH-' + t.toWarehouseId}`,
        quantity: Number(t.quantity),
        date: t.transferDate,
        route: ['/transfers', String(t.transferId)],
        status: t.status
      });
    }

    return items
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 12);
  });

  constructor(
    private inventoryService: InventoryService,
    private warehouseService: WarehouseService,
    private receiptService: StockReceiptService,
    private issueService: StockIssueService,
    private transferService: StockTransferService,
    private router: Router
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
      warehouses: this.warehouseService.getActive().pipe(catchError(() => of(null))),
      lowStock: this.inventoryService.getLowStock().pipe(catchError(() => of([] as LowStockItem[]))),
      balances: this.inventoryService.getBalances().pipe(catchError(() => of([] as InventoryBalance[]))),
      receipts: this.receiptService.getAll().pipe(catchError(() => of(null))),
      issues: this.issueService.getAll().pipe(catchError(() => of(null))),
      transfers: this.transferService.getAll().pipe(catchError(() => of(null)))
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ stats, warehouses, lowStock, balances, receipts, issues, transfers }) => {
          this.stats.set(stats);
          this.warehouses.set(warehouses ? warehouses.content : []);
          this.lowStockItems.set(lowStock);
          this.balances.set(balances);
          this.receipts.set(receipts ? receipts.content : []);
          this.issues.set(issues ? issues.content : []);
          this.transfers.set(transfers ? transfers.content : []);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Unable to reach backend API (/api). Start the Spring Boot server or configure the Vercel backend proxy.');
          this.loading.set(false);
        }
      });
  }

  onStatCardClick(route: string | null, scrollTarget?: string): void {
    if (scrollTarget) {
      document.getElementById(scrollTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (route) {
      this.router.navigate([route]);
    }
  }

  getStatCardConfig() {
    return [
      { label: 'Total Items', value: this.stats()?.totalItems ?? 0, icon: 'inventory_2', color: 'primary', route: '/items', scrollTo: undefined },
      { label: 'Total Warehouses', value: this.stats()?.totalWarehouses ?? 0, icon: 'warehouse', color: 'accent', route: '/warehouses', scrollTo: undefined },
      { label: 'Receipts', value: this.stats()?.totalReceipts ?? 0, icon: 'receipt_long', color: 'primary', route: '/receipts', scrollTo: undefined },
      { label: 'Issues', value: this.stats()?.totalIssues ?? 0, icon: 'inventory', color: 'accent', route: '/issues', scrollTo: undefined },
      { label: 'Transfers', value: this.stats()?.totalTransfers ?? 0, icon: 'swap_horiz', color: 'primary', route: '/transfers', scrollTo: undefined },
      { label: 'Pending Transfers', value: this.stats()?.pendingTransfers ?? 0, icon: 'hourglass_empty', color: 'warn', route: '/transfers', scrollTo: undefined },
      { label: 'Low Stock Items', value: this.stats()?.lowStockItems ?? 0, icon: 'warning', color: 'warn', route: null, scrollTo: 'low-stock-section' }
    ];
  }
}