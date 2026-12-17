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
import { ItemService } from '../../core/services/item.service';
import { WarehouseService } from '../../core/services/warehouse.service';
import { StockReceiptService } from '../../core/services/stock-receipt.service';
import { StockIssueService } from '../../core/services/stock-issue.service';
import { StockTransferService } from '../../core/services/stock-transfer.service';
import { DashboardStats, InventoryBalance, Item, LowStockItem, StockIssue, StockReceipt, StockTransfer, Warehouse } from '../../shared/models';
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

interface PieSlice {
  label: string;
  value: number;
  percent: number;
  color: string;
  path: string;
}

interface LineSeriesData {
  dates: string[];
  receiptPath: string;
  receiptAreaPath: string;
  issuePath: string;
  receiptPoints: { x: number; y: number; date: string; value: number }[];
  issuePoints: { x: number; y: number; date: string; value: number }[];
  maxY: number;
}

interface HistogramBin {
  label: string;
  count: number;
  heightPct: number;
  color: string;
}

interface ScatterPoint {
  x: number;
  y: number;
  r: number;
  color: string;
  tooltip: string;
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
  items = signal<Item[]>([]);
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

  categoryPieChart = computed<{ total: number; slices: PieSlice[] }>(() => {
    const categoryByItemId = new Map<number, string>();
    for (const item of this.items()) {
      if (item.itemId) {
        categoryByItemId.set(item.itemId, item.category || 'Uncategorized');
      }
    }
    const totals = new Map<string, number>();
    for (const b of this.filteredBalances()) {
      const cat = categoryByItemId.get(b.itemId) || 'General';
      totals.set(cat, (totals.get(cat) || 0) + Math.max(0, Number(b.currentStock || 0)));
    }
    const entries = Array.from(totals.entries())
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((sum, [, v]) => sum + v, 0);
    const colors = ['#3f51b5', '#00897b', '#fb8c00', '#8e24aa', '#e53935', '#039be5'];

    const cx = 75;
    const cy = 75;
    const radius = 64;
    let angle = -Math.PI / 2;
    const slices: PieSlice[] = entries.map(([label, value], idx) => {
      const pct = total > 0 ? Math.round((value / total) * 100) : 0;
      const sliceAngle = total > 0 ? (value / total) * Math.PI * 2 : 0;
      const endAngle = angle + sliceAngle;
      const x1 = cx + radius * Math.cos(angle);
      const y1 = cy + radius * Math.sin(angle);
      const x2 = cx + radius * Math.cos(endAngle);
      const y2 = cy + radius * Math.sin(endAngle);
      const largeArc = sliceAngle > Math.PI ? 1 : 0;
      const path = entries.length === 1
        ? `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`
        : `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
      angle = endAngle;
      return { label, value: Math.round(value), percent: pct, color: colors[idx % colors.length], path };
    });

    return { total: Math.round(total), slices };
  });

  movementLineChart = computed<LineSeriesData>(() => {
    const whId = this.selectedWarehouseId();
    const dateMap = new Map<string, { r: number; i: number }>();

    for (const rec of this.receipts()) {
      if (whId && rec.warehouseId !== whId) continue;
      const d = (rec.receiptDate || '').slice(0, 10);
      if (!d) continue;
      const cur = dateMap.get(d) || { r: 0, i: 0 };
      cur.r += Number(rec.quantity || 0);
      dateMap.set(d, cur);
    }
    for (const iss of this.issues()) {
      if (whId && iss.warehouseId !== whId) continue;
      const d = (iss.issueDate || '').slice(0, 10);
      if (!d) continue;
      const cur = dateMap.get(d) || { r: 0, i: 0 };
      cur.i += Number(iss.quantity || 0);
      dateMap.set(d, cur);
    }

    const dates = Array.from(dateMap.keys()).sort().slice(-10);
    if (dates.length === 0) {
      return { dates: [], receiptPath: '', receiptAreaPath: '', issuePath: '', receiptPoints: [], issuePoints: [], maxY: 0 };
    }

    const maxY = Math.max(
      ...dates.map(d => Math.max(dateMap.get(d)!.r, dateMap.get(d)!.i)),
      10
    );
    const padL = 38;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const w = 440;
    const h = 190;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const toX = (idx: number) => dates.length === 1 ? padL + plotW / 2 : padL + (idx / (dates.length - 1)) * plotW;
    const toY = (val: number) => padT + plotH - (val / maxY) * plotH;

    const receiptPoints = dates.map((d, idx) => ({
      x: Math.round(toX(idx)),
      y: Math.round(toY(dateMap.get(d)!.r)),
      date: d.slice(5),
      value: Math.round(dateMap.get(d)!.r)
    }));
    const issuePoints = dates.map((d, idx) => ({
      x: Math.round(toX(idx)),
      y: Math.round(toY(dateMap.get(d)!.i)),
      date: d.slice(5),
      value: Math.round(dateMap.get(d)!.i)
    }));

    const receiptPath = receiptPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const issuePath = issuePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const baseY = padT + plotH;
    const receiptAreaPath = receiptPoints.length > 0
      ? `${receiptPath} L ${receiptPoints[receiptPoints.length - 1].x} ${baseY} L ${receiptPoints[0].x} ${baseY} Z`
      : '';

    return { dates: dates.map(d => d.slice(5)), receiptPath, receiptAreaPath, issuePath, receiptPoints, issuePoints, maxY: Math.round(maxY) };
  });

  stockHistogram = computed<HistogramBin[]>(() => {
    const bins = [
      { label: '0', min: -Infinity, max: 0, count: 0, color: '#e53935' },
      { label: '1–50', min: 0.001, max: 50, count: 0, color: '#fb8c00' },
      { label: '51–150', min: 50.001, max: 150, count: 0, color: '#42a5f5' },
      { label: '151–400', min: 150.001, max: 400, count: 0, color: '#3f51b5' },
      { label: '401+', min: 400.001, max: Infinity, count: 0, color: '#2e7d32' }
    ];
    for (const b of this.filteredBalances()) {
      const qty = Number(b.currentStock || 0);
      const bin = bins.find(x => qty >= x.min && qty <= x.max);
      if (bin) bin.count++;
    }
    const maxCount = Math.max(...bins.map(b => b.count), 1);
    return bins.map(b => ({
      label: b.label,
      count: b.count,
      heightPct: b.count > 0 ? Math.max(12, Math.round((b.count / maxCount) * 100)) : 4,
      color: b.color
    }));
  });

  scatterPlot = computed<{ points: ScatterPoint[]; maxVal: number; lineEnd: { x: number; y: number } }>(() => {
    const list = this.filteredBalances();
    const maxVal = Math.max(
      ...list.map(b => Math.max(Number(b.reorderLevel || 0), Number(b.currentStock || 0))),
      100
    );
    const padL = 40;
    const padB = 28;
    const padT = 16;
    const padR = 16;
    const w = 440;
    const h = 190;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const points: ScatterPoint[] = list.map(b => {
      const reorder = Number(b.reorderLevel || 0);
      const stock = Number(b.currentStock || 0);
      const x = Math.round(padL + (reorder / maxVal) * plotW);
      const y = Math.round(padT + plotH - (stock / maxVal) * plotH);
      return {
        x,
        y,
        r: stock <= reorder ? 6 : 5,
        color: stock <= reorder ? '#e53935' : '#3f51b5',
        tooltip: `${b.itemCode} (${b.warehouseName || 'WH-' + b.warehouseId}): Stock ${stock} / Reorder ${reorder}`
      };
    });

    return {
      points,
      maxVal: Math.round(maxVal),
      lineEnd: { x: padL + plotW, y: padT }
    };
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
    private itemService: ItemService,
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
      items: this.itemService.getAll({ page: 0, size: 1000 }).pipe(catchError(() => of(null))),
      warehouses: this.warehouseService.getActive().pipe(catchError(() => of(null))),
      lowStock: this.inventoryService.getLowStock().pipe(catchError(() => of([] as LowStockItem[]))),
      balances: this.inventoryService.getBalances().pipe(catchError(() => of([] as InventoryBalance[]))),
      receipts: this.receiptService.getAll().pipe(catchError(() => of(null))),
      issues: this.issueService.getAll().pipe(catchError(() => of(null))),
      transfers: this.transferService.getAll().pipe(catchError(() => of(null)))
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ stats, items, warehouses, lowStock, balances, receipts, issues, transfers }) => {
          this.stats.set(stats);
          this.items.set(items ? items.content : []);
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