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
import { ItemService } from '../../../core/services/item.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { Item, PaginatedResponse, Pageable, SearchParams } from '../../../shared/models';

@Component({
  selector: 'app-item-list',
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
  templateUrl: './item-list.component.html',
  styleUrl: './item-list.component.scss'
})
export class ItemListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['itemCode', 'itemName', 'category', 'unit', 'reorderLevel', 'active', 'actions'];
  dataSource = signal<Item[]>([]);

  totalItems = signal(0);
  pageSize = signal(10);
  pageIndex = signal(0);
  sortActive = signal('itemCode');
  sortDirection = signal<'asc' | 'desc'>('asc');
  loading = signal(false);
  searchControl = new FormControl('');

  constructor(
    private itemService: ItemService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadItems();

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
        this.loadItems();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadItems(): void {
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

    this.itemService.getAll(pageable, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<Item>) => {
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
    this.loadItems();
  }

  onSortChange(sort: Sort): void {
    this.sortActive.set(sort.active);
    this.sortDirection.set(sort.direction as 'asc' | 'desc');
    this.loadItems();
  }

  onCreate(): void {
    this.router.navigate(['/items/new']);
  }

  onEdit(item: Item): void {
    this.router.navigate(['/items', item.itemId, 'edit']);
  }

  onView(item: Item): void {
    this.router.navigate(['/items', item.itemId]);
  }

  onDeactivate(item: Item): void {
    const dialogData: ConfirmDialogData = {
      title: 'Deactivate Item',
      message: `Are you sure you want to deactivate "${item.itemName}" (${item.itemCode})?`,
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
      if (result && item.itemId) {
        this.itemService.deactivate(item.itemId)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.loadItems();
            }
          });
      }
    });
  }

  onDelete(item: Item): void {
    const dialogData: ConfirmDialogData = {
      title: 'Delete Item',
      message: `Are you sure you want to delete "${item.itemName}" (${item.itemCode})? This action cannot be undone.`,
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
      if (result && item.itemId) {
        this.deleteItem(item.itemId);
      }
    });
  }

  private deleteItem(id: number): void {
    this.itemService.delete(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadItems();
        }
      });
  }

  trackByItemId(index: number, item: Item): number {
    return item.itemId || index;
  }
}