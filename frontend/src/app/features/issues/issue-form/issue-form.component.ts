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

  availableStock = signal<number | null>(null);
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
      issueNumber: ['', [Validators.required, Validators.maxLength(50)]],
      itemId: ['', Validators.required],
      warehouseId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      issueDate: [today, Validators.required],
      issuedTo: ['', [Validators.required, Validators.maxLength(100)]],
      purpose: ['', [Validators.required, Validators.maxLength(200)]],
      remarks: ['']
    });

    // Watch for item/warehouse changes to check stock
    this.form.get('itemId')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.checkAvailableStock();
    });
    this.form.get('warehouseId')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.checkAvailableStock();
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
            this.availableStock.set(balance ? balance.quantityAvailable : 0);

            const requestedQty = this.form.get('quantity')?.value || 0;
            if (balance && requestedQty > balance.quantityAvailable) {
              this.stockWarning.set(`Warning: Only ${balance.quantityAvailable} units available in stock. Requested: ${requestedQty}`);
            } else if (!balance) {
              this.stockWarning.set('Warning: No stock available for this item in the selected warehouse.');
            }
            this.stockLoading.set(false);
          },
          error: () => {
            this.stockLoading.set(false);
            this.availableStock.set(null);
          }
        });
    } else {
      this.availableStock.set(null);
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
            purpose: issue.purpose,
            remarks: issue.remarks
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

    // Check stock if not editing
    if (!this.isEditMode() && this.stockWarning()) {
      if (!confirm(this.stockWarning() + '\n\nDo you want to proceed anyway?')) {
        return;
      }
    }

    this.saving.set(true);
    this.error.set(null);

    const formValue = this.form.value;
    const issueData: StockIssue = {
      ...formValue,
      issueDate: formValue.issueDate instanceof Date
        ? formValue.issueDate.toISOString().split('T')[0]
        : formValue.issueDate
    };

    if (this.isEditMode() && this.issueId) {
      this.issueService.update(this.issueId, issueData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.router.navigate(['/issues', this.issueId]);
          },
          error: (err) => {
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