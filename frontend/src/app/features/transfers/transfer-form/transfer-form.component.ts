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
import { StockTransferService } from '../../../core/services/stock-transfer.service';
import { ItemService } from '../../../core/services/item.service';
import { WarehouseService } from '../../../core/services/warehouse.service';
import { toIsoDateString } from '../../../core/utils/date-format';
import { StockTransfer, Item, Warehouse, TransferStatus, PaginatedResponse, SearchParams } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-transfer-form',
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
  templateUrl: './transfer-form.component.html',
  styleUrl: './transfer-form.component.scss'
})
export class TransferFormComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  form!: FormGroup;
  loading = signal(false);
  saving = signal(false);
  isEditMode = signal(false);
  transferId: number | null = null;
  error = signal<string | null>(null);

  items = signal<Item[]>([]);
  warehouses = signal<Warehouse[]>([]);
  itemsLoading = signal(false);
  warehousesLoading = false;

  minDate = new Date();
  maxDate = new Date();

  statusOptions: TransferStatus[] = ['PENDING', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED'];

  constructor(
    private fb: FormBuilder,
    private transferService: StockTransferService,
    private itemService: ItemService,
    private warehouseService: WarehouseService,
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
      transferNumber: ['', [Validators.required, Validators.maxLength(30)]],
      itemId: ['', Validators.required],
      fromWarehouseId: ['', Validators.required],
      toWarehouseId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(0.01)]],
      transferDate: [today, Validators.required],
      status: ['PENDING', Validators.required],
      remarks: ['', Validators.maxLength(500)]
    });

    // Validate that from and to warehouses are different
    this.form.get('toWarehouseId')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.validateWarehouses();
    });
    this.form.get('fromWarehouseId')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.validateWarehouses();
    });
  }

  validateWarehouses(): void {
    const fromId = this.form.get('fromWarehouseId')?.value;
    const toId = this.form.get('toWarehouseId')?.value;

    if (fromId && toId && fromId === toId) {
      this.form.get('toWarehouseId')?.setErrors({ sameWarehouse: true });
    } else {
      const errors = this.form.get('toWarehouseId')?.errors;
      if (errors) {
        delete errors['sameWarehouse'];
        if (Object.keys(errors).length === 0) {
          this.form.get('toWarehouseId')?.setErrors(null);
        } else {
          this.form.get('toWarehouseId')?.setErrors(errors);
        }
      }
    }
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
    this.warehousesLoading = true;
    const filters: SearchParams = { page: 0, size: 1000 };

    this.warehouseService.getActive(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<Warehouse>) => {
          this.warehouses.set(response.content);
          this.warehousesLoading = false;
        },
        error: () => {
          this.warehousesLoading = false;
        }
      });
  }

  checkEditMode(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.transferId = +idParam;
      this.isEditMode.set(true);
      this.loadTransfer(this.transferId);
    }
  }

  loadTransfer(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.transferService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (transfer: StockTransfer) => {
          this.form.patchValue({
            transferNumber: transfer.transferNumber,
            itemId: transfer.itemId,
            fromWarehouseId: transfer.fromWarehouseId,
            toWarehouseId: transfer.toWarehouseId,
            quantity: transfer.quantity,
            transferDate: new Date(transfer.transferDate),
            status: transfer.status,
            remarks: transfer.remarks
          });
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load transfer');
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
    const transferData: StockTransfer = {
      ...formValue,
      transferDate: toIsoDateString(formValue.transferDate)
    };

    if (this.isEditMode() && this.transferId) {
      this.transferService.update(this.transferId, transferData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.router.navigate(['/transfers', this.transferId]);
          },
          error: (err) => {
            this.error.set(err?.message || 'Failed to update transfer');
            this.saving.set(false);
          }
        });
    } else {
      this.transferService.create(transferData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (transfer) => {
            this.router.navigate(['/transfers', transfer.transferId]);
          },
          error: (err) => {
            this.error.set(err?.message || 'Failed to create transfer');
            this.saving.set(false);
          }
        });
    }
  }

  onCancel(): void {
    if (this.isEditMode() && this.transferId) {
      this.router.navigate(['/transfers', this.transferId]);
    } else {
      this.router.navigate(['/transfers']);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsTouched();
    });
  }
}