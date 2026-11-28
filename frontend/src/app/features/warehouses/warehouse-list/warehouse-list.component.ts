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
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { WarehouseService } from '../../../core/services/warehouse.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { Warehouse, PaginatedResponse, Pageable, SearchParams } from '../../../shared/models';

@Component({
  selector: 'app-warehouse-list',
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
    MatChipsModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './warehouse-list.component.html',
  styleUrl: './warehouse-list.component.scss'
})
export class WarehouseListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['warehouseCode', 'warehouseName', 'city', 'contactPerson', 'active', 'actions'];
  dataSource = signal<Warehouse[]>([]);

  totalItems = signal(0);
  pageSize = signal(10);
  pageIndex = signal(0);
  sortActive = signal('warehouseCode');
  sortDirection = signal<'asc' | 'desc'>('asc');
  loading = signal(false);
  searchControl = new FormControl('');

  constructor(
    private warehouseService: WarehouseService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadWarehouses();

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
        this.loadWarehouses();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadWarehouses(): void {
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

    this.warehouseService.getAll(pageable, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<Warehouse>) => {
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
    this.loadWarehouses();
  }

  onSortChange(sort: Sort): void {
    this.sortActive.set(sort.active);
    this.sortDirection.set(sort.direction as 'asc' | 'desc');
    this.loadWarehouses();
  }

  onCreate(): void {
    this.router.navigate(['/warehouses/new']);
  }

  onEdit(warehouse: Warehouse): void {
    this.router.navigate(['/warehouses', warehouse.warehouseId, 'edit']);
  }

  onView(warehouse: Warehouse): void {
    this.router.navigate(['/warehouses', warehouse.warehouseId]);
  }

  onDeactivate(warehouse: Warehouse): void {
    const dialogData: ConfirmDialogData = {
      title: 'Deactivate Warehouse',
      message: `Are you sure you want to deactivate "${warehouse.warehouseName}" (${warehouse.warehouseCode})?`,
      confirmText: 'Deactivate',
      cancelText: 'Cancel',
      icon: 'block',
      color: 'warn'
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: dialogData,
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && warehouse.warehouseId) {
        this.warehouseService.deactivate(warehouse.warehouseId)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.loadWarehouses();
            }
          });
      }
    });
  }

  onDelete(warehouse: Warehouse): void {
    const dialogData: ConfirmDialogData = {
      title: 'Delete Warehouse',
      message: `Are you sure you want to delete "${warehouse.warehouseName}" (${warehouse.warehouseCode})? This action cannot be undone.`,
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
      if (result && warehouse.warehouseId) {
        this.deleteWarehouse(warehouse.warehouseId);
      }
    });
  }

  private deleteWarehouse(id: number): void {
    this.warehouseService.delete(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadWarehouses();
        }
      });
  }

  trackByWarehouseId(index: number, warehouse: Warehouse): number {
    return warehouse.warehouseId || index;
  }
}