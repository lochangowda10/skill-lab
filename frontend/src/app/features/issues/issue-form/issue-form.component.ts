import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { StockIssueService } from '../../../core/services/stock-issue.service';
import { ItemService } from '../../../core/services/item.service';
import { WarehouseService } from '../../../core/services/warehouse.service';
import { InventoryService } from '../../../core/services/inventory.service';
import { toIsoDateString } from '../../../core/utils/date-format';
import { StockIssue, Item, Warehouse, InventoryBalance, PaginatedResponse, SearchParams } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-issue-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCardModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './issue-form.component.html',
  styleUrl: './issue-form.component.scss'
})
export class IssueFormComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  form!: FormGroup;
  loading = signal(false);
  saving = signal(false);
  isEditMode = signal(false);
  issueId: number | null = null;
  error = signal<string | null>(null);

  items = signal<Item[]>([]);
  warehouses = signal<Warehouse[]>([]);
  itemsLoading = signal(false);
  warehousesLoading = signal(false);

  currentStock = signal<number | null>(null);
  stockLoading = signal(false);
  stockWarning = signal<string | null>(null);

  minDate = new Date();
  maxDate = new Date();

  constructor(
    private fb: FormBuilder,
    private issueService: StockIssueService,
    private itemService: ItemService,
    private warehouseService: WarehouseService,
    private inventoryService: InventoryService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadItems();
    this.loadWarehouses();
    this.checkEditMode();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm(): void {
    const today = new Date();
    this.maxDate = today;

    this.form = this.fb.group({
      issueNumber: ['', [Validators.required, Validators.maxLength(30)]],
      itemId: ['', Validators.required],
      warehouseId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(0.01)]],
      issueDate: [today, Validators.required],
      issuedTo: ['', [Validators.required, Validators.maxLength(100)]],
      purpose: ['', [Validators.required, Validators.maxLength(200)]]
    });

    // Watch for item/warehouse/quantity changes to check stock
    this.form.get('itemId')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.checkAvailableStock();
    });
    this.form.get('warehouseId')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.checkAvailableStock();
    });
    this.form.get('quantity')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateStockWarning();
    });
  }

  loadItems(): void {
    this.itemsLoading.set(true);
    const filters: SearchParams = { page: 0, size: 1000 };

    this.itemService.getActive(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<Item>) => {
          this.items.set(response.content);
          this.itemsLoading.set(false);
        },
        error: () => {
          this.itemsLoading.set(false);
        }
      });
  }

  loadWarehouses(): void {
    this.warehousesLoading.set(true);
    const filters: SearchParams = { page: 0, size: 1000 };

    this.warehouseService.getActive(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<Warehouse>) => {
          this.warehouses.set(response.content);
          this.warehousesLoading.set(false);
        },
        error: () => {
          this.warehousesLoading.set(false);
        }
      });
  }

  checkAvailableStock(): void {
    const itemId = this.form.get('itemId')?.value;
    const warehouseId = this.form.get('warehouseId')?.value;

    if (itemId && warehouseId) {
      this.stockLoading.set(true);
      this.stockWarning.set(null);

      this.inventoryService.getBalances(warehouseId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (balances: InventoryBalance[]) => {
            const balance = balances.find(b => b.itemId === itemId);
            this.currentStock.set(balance ? balance.currentStock : 0);
            this.updateStockWarning();
            this.stockLoading.set(false);
          },
          error: () => {
            this.stockLoading.set(false);
            this.currentStock.set(null);
          }
        });
    } else {
      this.currentStock.set(null);
      this.stockWarning.set(null);
    }
  }

  private updateStockWarning(): void {
    const available = this.currentStock();
    if (available === null) {
      this.stockWarning.set(null);
      return;
    }
    const requestedQty = Number(this.form.get('quantity')?.value || 0);
    if (available <= 0) {
      this.stockWarning.set('Warning: No stock available for this item in the selected warehouse.');
    } else if (requestedQty > available) {
      this.stockWarning.set(`Warning: Only ${available} units currently in stock. Requested: ${requestedQty}`);
    } else {
      this.stockWarning.set(null);
    }
  }

  checkEditMode(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.issueId = +idParam;
      this.isEditMode.set(true);
      this.loadIssue(this.issueId);
    }
  }

  loadIssue(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.issueService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (issue: StockIssue) => {
          this.form.patchValue({
            issueNumber: issue.issueNumber,
            itemId: issue.itemId,
            warehouseId: issue.warehouseId,
            quantity: issue.quantity,
            issueDate: new Date(issue.issueDate),
            issuedTo: issue.issuedTo,
            purpose: issue.purpose
          });
          this.loading.set(false);
          this.checkAvailableStock();
        },
        error: (err) => {
          this.error.set('Failed to load issue');
          this.loading.set(false);
        }
      });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    const formValue = this.form.value;
    const issueData: StockIssue = {
      ...formValue,
      issueDate: toIsoDateString(formValue.issueDate)
    };

    if (this.isEditMode() && this.issueId) {
      this.issueService.update(this.issueId, issueData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.router.navigate(['/issues', this.issueId]);
          },
          error: (err) => {
            this.error.set(err?.message || 'Failed to update issue');
            this.saving.set(false);
          }
        });
    } else {
      this.issueService.create(issueData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (issue) => {
            this.router.navigate(['/issues', issue.issueId]);
          },
          error: (err) => {
            this.error.set(err?.message || 'Failed to create issue');
            this.saving.set(false);
          }
        });
    }
  }

  onCancel(): void {
    if (this.isEditMode() && this.issueId) {
      this.router.navigate(['/issues', this.issueId]);
    } else {
      this.router.navigate(['/issues']);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsTouched();
    });
  }
}