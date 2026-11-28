import { Component, OnInit, OnDestroy, ViewChild, signal } from '@angular/core';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSortModule, MatSort, Sort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { StockTransferService } from '../../../core/services/stock-transfer.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { StockTransfer, TransferStatus, PaginatedResponse, Pageable, SearchParams } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-transfer-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatChipsModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './transfer-list.component.html',
  styleUrl: './transfer-list.component.scss'
})
export class TransferListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['transferNumber', 'itemName', 'fromWarehouse', 'toWarehouse', 'quantity', 'transferDate', 'status', 'actions'];
  dataSource = signal<StockTransfer[]>([]);

  totalItems = signal(0);
  pageSize = signal(10);
  pageIndex = signal(0);
  sortActive = signal('transferDate');
  sortDirection = signal<'asc' | 'desc'>('desc');
  loading = signal(false);
  searchControl = new FormControl('');
  statusFilter = new FormControl('');

  statusOptions: TransferStatus[] = ['PENDING', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED'];

  constructor(
    private transferService: StockTransferService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadTransfers();

    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.pageIndex.set(0);
        if (this.paginator) {
          this.paginator.firstPage();
        }
        this.loadTransfers();
      });

    this.statusFilter.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.pageIndex.set(0);
        if (this.paginator) {
          this.paginator.firstPage();
        }
        this.loadTransfers();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTransfers(): void {
    this.loading.set(true);

    const pageable: Pageable = {
      page: this.pageIndex(),
      size: this.pageSize(),
      sort: `${this.sortActive()},${this.sortDirection()}`
    };

    const filters: SearchParams = {};
    const searchTerm = this.searchControl.value?.trim();
    if (searchTerm) {
      filters['search'] = searchTerm;
    }
    const status = this.statusFilter.value;
    if (status) {
      filters['status'] = status;
    }

    this.transferService.getAll(pageable, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<StockTransfer>) => {
          this.dataSource.set(response.content);
          this.totalItems.set(response.totalElements);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
        }
      });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadTransfers();
  }

  onSortChange(sort: Sort): void {
    this.sortActive.set(sort.active);
    this.sortDirection.set(sort.direction as 'asc' | 'desc');
    this.loadTransfers();
  }

  onCreate(): void {
    this.router.navigate(['/transfers/new']);
  }

  onView(transfer: StockTransfer): void {
    this.router.navigate(['/transfers', transfer.transferId]);
  }

  onEdit(transfer: StockTransfer): void {
    this.router.navigate(['/transfers', transfer.transferId, 'edit']);
  }

  onComplete(transfer: StockTransfer): void {
    if (transfer.status !== 'PENDING' && transfer.status !== 'IN_TRANSIT') return;

    const fromName = transfer.fromWarehouseName || transfer.fromWarehouse?.warehouseName || transfer.fromWarehouseId;
    const toName = transfer.toWarehouseName || transfer.toWarehouse?.warehouseName || transfer.toWarehouseId;
    const dialogData: ConfirmDialogData = {
      title: 'Complete Transfer',
      message: `Are you sure you want to complete transfer "${transfer.transferNumber}"? This will move stock from ${fromName} to ${toName}.`,
      confirmText: 'Complete',
      cancelText: 'Cancel',
      icon: 'check_circle',
      color: 'primary'
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: dialogData,
      width: '450px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && transfer.transferId) {
        this.completeTransfer(transfer.transferId);
      }
    });
  }

  onDelete(transfer: StockTransfer): void {
    const dialogData: ConfirmDialogData = {
      title: 'Delete Transfer',
      message: `Are you sure you want to delete transfer "${transfer.transferNumber}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      icon: 'delete',
      color: 'warn'
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: dialogData,
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && transfer.transferId) {
        this.deleteTransfer(transfer.transferId);
      }
    });
  }

  private completeTransfer(id: number): void {
    this.transferService.completeTransfer(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadTransfers();
        }
      });
  }

  private deleteTransfer(id: number): void {
    this.transferService.delete(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadTransfers();
        }
      });
  }

  getStatusClass(status: TransferStatus): string {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'IN_TRANSIT': return 'status-in-transit';
      case 'COMPLETED': return 'status-completed';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  }

  getStatusIcon(status: TransferStatus): string {
    switch (status) {
      case 'PENDING': return 'hourglass_empty';
      case 'IN_TRANSIT': return 'local_shipping';
      case 'COMPLETED': return 'check_circle';
      case 'CANCELLED': return 'cancel';
      default: return 'help';
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  trackByTransferId(index: number, transfer: StockTransfer): number {
    return transfer.transferId || index;
  }
}