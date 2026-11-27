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
import { StockIssueService } from '../../../core/services/stock-issue.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { StockIssue, PaginatedResponse, Pageable, SearchParams } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-issue-list',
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
  templateUrl: './issue-list.component.html',
  styleUrl: './issue-list.component.scss'
})
export class IssueListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['issueNumber', 'itemName', 'warehouseName', 'quantity', 'issueDate', 'issuedTo', 'actions'];
  dataSource = signal<StockIssue[]>([]);

  totalItems = signal(0);
  pageSize = signal(10);
  pageIndex = signal(0);
  sortActive = signal('issueDate');
  sortDirection = signal<'asc' | 'desc'>('desc');
  loading = signal(false);
  searchControl = new FormControl('');

  constructor(
    private issueService: StockIssueService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadIssues();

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
        this.loadIssues();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadIssues(): void {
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

    this.issueService.getAll(pageable, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<StockIssue>) => {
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
    this.loadIssues();
  }

  onSortChange(sort: Sort): void {
    this.sortActive.set(sort.active);
    this.sortDirection.set(sort.direction as 'asc' | 'desc');
    this.loadIssues();
  }

  onCreate(): void {
    this.router.navigate(['/issues/new']);
  }

  onView(issue: StockIssue): void {
    this.router.navigate(['/issues', issue.issueId]);
  }

  onEdit(issue: StockIssue): void {
    this.router.navigate(['/issues', issue.issueId, 'edit']);
  }

  onDelete(issue: StockIssue): void {
    const dialogData: ConfirmDialogData = {
      title: 'Delete Issue',
      message: `Are you sure you want to delete issue "${issue.issueNumber}"? This action cannot be undone.`,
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
      if (result && issue.issueId) {
        this.deleteIssue(issue.issueId);
      }
    });
  }

  private deleteIssue(id: number): void {
    this.issueService.delete(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadIssues();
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

  trackByIssueId(index: number, issue: StockIssue): number {
    return issue.issueId || index;
  }
}