import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { WarehouseService } from '../../../core/services/warehouse.service';
import { Warehouse } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-warehouse-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './warehouse-detail.component.html',
  styleUrl: './warehouse-detail.component.scss'
})
export class WarehouseDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  warehouse = signal<Warehouse | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  warehouseId: number | null = null;

  constructor(
    private warehouseService: WarehouseService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.warehouseId = +idParam;
      this.loadWarehouse(this.warehouseId);
    } else {
      this.router.navigate(['/warehouses']);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadWarehouse(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.warehouseService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (warehouse: Warehouse) => {
          this.warehouse.set(warehouse);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load warehouse');
          this.loading.set(false);
        }
      });
  }

  onEdit(): void {
    if (this.warehouseId) {
      this.router.navigate(['/warehouses', this.warehouseId, 'edit']);
    }
  }

  onBack(): void {
    this.router.navigate(['/warehouses']);
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}