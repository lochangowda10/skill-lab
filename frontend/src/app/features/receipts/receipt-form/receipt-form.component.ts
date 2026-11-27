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
import { StockReceiptService } from '../../../core/services/stock-receipt.service';
import { ItemService } from '../../../core/services/item.service';
import { WarehouseService } from '../../../core/services/warehouse.service';
import { StockReceipt, Item, Warehouse, PaginatedResponse, SearchParams } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-receipt-form',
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
  templateUrl: './receipt-form.component.html',
  styleUrl: './receipt-form.component.scss'
})
export class ReceiptFormComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  form!: FormGroup;
  loading = signal(false);
  saving = signal(false);
  isEditMode = signal(false);
  receiptId: number | null = null;
  error = signal<string | null>(null);

  items = signal<Item[]>([]);
  warehouses = signal<Warehouse[]>([]);
  itemsLoading = signal(false);
  warehousesLoading = signal(false);

  minDate = new Date();
  maxDate = new Date();

  constructor(
    private fb: FormBuilder,
    private receiptService: StockReceiptService,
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
      receiptNumber: ['', [Validators.required, Validators.maxLength(50)]],
      itemId: ['', Validators.required],
      warehouseId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      unitCost: [null, [Validators.min(0)]],
      receiptDate: [today, Validators.required],
      supplierName: ['', Validators.maxLength(100)],
      supplierInvoiceNumber: ['', Validators.maxLength(50)],
      referenceNumber: ['', Validators.maxLength(50)],
      remarks: ['']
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

  checkEditMode(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.receiptId = +idParam;
      this.isEditMode.set(true);
      this.loadReceipt(this.receiptId);
    }
  }

  loadReceipt(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.receiptService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (receipt: StockReceipt) => {
          this.form.patchValue({
            receiptNumber: receipt.receiptNumber,
            itemId: receipt.itemId,
            warehouseId: receipt.warehouseId,
            quantity: receipt.quantity,
            unitCost: receipt.unitCost,
            receiptDate: new Date(receipt.receiptDate),
            supplierName: receipt.supplierName,
            supplierInvoiceNumber: receipt.supplierInvoiceNumber,
            referenceNumber: receipt.referenceNumber,
            remarks: receipt.remarks
          });
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load receipt');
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
    const receiptData: StockReceipt = {
      ...formValue,
      receiptDate: formValue.receiptDate instanceof Date
        ? formValue.receiptDate.toISOString().split('T')[0]
        : formValue.receiptDate
    };

    if (this.isEditMode() && this.receiptId) {
      this.receiptService.update(this.receiptId, receiptData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.router.navigate(['/receipts', this.receiptId]);
          },
          error: (err) => {
            this.saving.set(false);
          }
        });
    } else {
      this.receiptService.create(receiptData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (receipt) => {
            this.router.navigate(['/receipts', receipt.receiptId]);
          },
          error: (err) => {
            this.saving.set(false);
          }
        });
    }
  }

  onCancel(): void {
    if (this.isEditMode() && this.receiptId) {
      this.router.navigate(['/receipts', this.receiptId]);
    } else {
      this.router.navigate(['/receipts']);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsTouched();
    });
  }
}