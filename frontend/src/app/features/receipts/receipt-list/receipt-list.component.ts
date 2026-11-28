import { Component, OnInit, OnDestroy, ViewChild, signal } from '@angular/core';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSortModule, MatSort, Sort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { StockReceiptService } from '../../../core/services/stock-receipt.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { StockReceipt, PaginatedResponse, Pageable, SearchParams } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-receipt-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './receipt-list.component.html',
  styleUrl: './receipt-list.component.scss'
})
export class ReceiptListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['receiptNumber', 'itemName', 'warehouseName', 'quantity', 'receiptDate', 'referenceNumber', 'actions'];
  dataSource = signal<StockReceipt[]>([]);

  totalItems = signal(0);
  pageSize = signal(10);
  pageIndex = signal(0);
  sortActive = signal('receiptDate');
  sortDirection = signal<'asc' | 'desc'>('desc');
  loading = signal(false);
  searchControl = new FormControl('');

  constructor(
    private receiptService: StockReceiptService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadReceipts();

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
        this.loadReceipts();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadReceipts(): void {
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

    this.receiptService.getAll(pageable, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<StockReceipt>) => {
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
    this.loadReceipts();
  }

  onSortChange(sort: Sort): void {
    this.sortActive.set(sort.active);
    this.sortDirection.set(sort.direction as 'asc' | 'desc');
    this.loadReceipts();
  }

  onCreate(): void {
    this.router.navigate(['/receipts/new']);
  }

  onView(receipt: StockReceipt): void {
    this.router.navigate(['/receipts', receipt.receiptId]);
  }

  onEdit(receipt: StockReceipt): void {
    this.router.navigate(['/receipts', receipt.receiptId, 'edit']);
  }

  onDelete(receipt: StockReceipt): void {
    const dialogData: ConfirmDialogData = {
      title: 'Delete Receipt',
      message: `Are you sure you want to delete receipt "${receipt.receiptNumber}"? This action cannot be undone.`,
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
      if (result && receipt.receiptId) {
        this.deleteReceipt(receipt.receiptId);
      }
    });
  }

  private deleteReceipt(id: number): void {
    this.receiptService.delete(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadReceipts();
        }
      });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  trackByReceiptId(index: number, receipt: StockReceipt): number {
    return receipt.receiptId || index;
  }
}