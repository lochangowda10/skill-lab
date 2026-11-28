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
import { ItemService } from '../../../core/services/item.service';
import { Item } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-item-form',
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
  templateUrl: './item-form.component.html',
  styleUrl: './item-form.component.scss'
})
export class ItemFormComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  form!: FormGroup;
  loading = signal(false);
  saving = signal(false);
  isEditMode = signal(false);
  itemId: number | null = null;
  error = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private itemService: ItemService,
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
      itemCode: ['', [Validators.required, Validators.maxLength(20)]],
      itemName: ['', [Validators.required, Validators.maxLength(100)]],
      category: ['', Validators.maxLength(50)],
      unit: ['', [Validators.required, Validators.maxLength(20)]],
      reorderLevel: [0, [Validators.required, Validators.min(0)]],
      active: [true]
    });
  }

  checkEditMode(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.itemId = +idParam;
      this.isEditMode.set(true);
      this.loadItem(this.itemId);
    }
  }

  loadItem(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.itemService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (item: Item) => {
          this.form.patchValue({
            itemCode: item.itemCode,
            itemName: item.itemName,
            category: item.category,
            unit: item.unit,
            reorderLevel: item.reorderLevel,
            active: item.active
          });
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load item');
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

    const itemData: Item = this.form.value;

    if (this.isEditMode() && this.itemId) {
      this.itemService.update(this.itemId, itemData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.router.navigate(['/items', this.itemId]);
          },
          error: (err) => {
            this.error.set(err?.message || 'Failed to update item');
            this.saving.set(false);
          }
        });
    } else {
      this.itemService.create(itemData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (item) => {
            this.router.navigate(['/items', item.itemId]);
          },
          error: (err) => {
            this.error.set(err?.message || 'Failed to create item');
            this.saving.set(false);
          }
        });
    }
  }

  onCancel(): void {
    if (this.isEditMode() && this.itemId) {
      this.router.navigate(['/items', this.itemId]);
    } else {
      this.router.navigate(['/items']);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string | null {
    const control = this.form.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) return `${fieldName} is required`;
      if (control.errors['maxlength']) return `${fieldName} is too long`;
      if (control.errors['min']) return `${fieldName} must be at least ${control.errors['min'].min}`;
    }
    return null;
  }
}