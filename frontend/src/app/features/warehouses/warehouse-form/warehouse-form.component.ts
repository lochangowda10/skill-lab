import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { WarehouseService } from '../../../core/services/warehouse.service';
import { Warehouse } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-warehouse-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatCheckboxModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './warehouse-form.component.html',
  styleUrl: './warehouse-form.component.scss'
})
export class WarehouseFormComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  form!: FormGroup;
  loading = signal(false);
  saving = signal(false);
  isEditMode = signal(false);
  warehouseId: number | null = null;
  error = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private warehouseService: WarehouseService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.checkEditMode();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm(): void {
    this.form = this.fb.group({
      warehouseCode: ['', [Validators.required, Validators.maxLength(20)]],
      warehouseName: ['', [Validators.required, Validators.maxLength(100)]],
      address: ['', Validators.maxLength(255)],
      city: ['', Validators.maxLength(50)],
      contactPerson: ['', Validators.maxLength(100)],
      active: [true]
    });
  }

  checkEditMode(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.warehouseId = +idParam;
      this.isEditMode.set(true);
      this.loadWarehouse(this.warehouseId);
    }
  }

  loadWarehouse(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.warehouseService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (warehouse: Warehouse) => {
          this.form.patchValue({
            warehouseCode: warehouse.warehouseCode,
            warehouseName: warehouse.warehouseName,
            address: warehouse.address,
            city: warehouse.city,
            contactPerson: warehouse.contactPerson,
            active: warehouse.active
          });
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load warehouse');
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

    const warehouseData: Warehouse = this.form.value;

    if (this.isEditMode() && this.warehouseId) {
      this.warehouseService.update(this.warehouseId, warehouseData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.router.navigate(['/warehouses', this.warehouseId]);
          },
          error: (err) => {
            this.error.set(err?.message || 'Failed to update warehouse');
            this.saving.set(false);
          }
        });
    } else {
      this.warehouseService.create(warehouseData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (warehouse) => {
            this.router.navigate(['/warehouses', warehouse.warehouseId]);
          },
          error: (err) => {
            this.error.set(err?.message || 'Failed to create warehouse');
            this.saving.set(false);
          }
        });
    }
  }

  onCancel(): void {
    if (this.isEditMode() && this.warehouseId) {
      this.router.navigate(['/warehouses', this.warehouseId]);
    } else {
      this.router.navigate(['/warehouses']);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsTouched();
    });
  }
}