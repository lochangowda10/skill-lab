import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { StockReceiptService } from '../../../core/services/stock-receipt.service';
import { StockReceipt } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-receipt-detail',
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
  templateUrl: './receipt-detail.component.html',
  styleUrl: './receipt-detail.component.scss'
})
export class ReceiptDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  receipt = signal<StockReceipt | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  receiptId: number | null = null;

  constructor(
    private receiptService: StockReceiptService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.receiptId = +idParam;
      this.loadReceipt(this.receiptId);
    } else {
      this.router.navigate(['/receipts']);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadReceipt(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.receiptService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (receipt: StockReceipt) => {
          this.receipt.set(receipt);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load receipt');
          this.loading.set(false);
        }
      });
  }

  onEdit(): void {
    if (this.receiptId) {
      this.router.navigate(['/receipts', this.receiptId, 'edit']);
    }
  }

  onBack(): void {
    this.router.navigate(['/receipts']);
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatCurrency(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
}