import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { StockTransferService } from '../../../core/services/stock-transfer.service';
import { StockTransfer, TransferStatus } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-transfer-detail',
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
  templateUrl: './transfer-detail.component.html',
  styleUrl: './transfer-detail.component.scss'
})
export class TransferDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  transfer = signal<StockTransfer | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  transferId: number | null = null;

  constructor(
    private transferService: StockTransferService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.transferId = +idParam;
      this.loadTransfer(this.transferId);
    } else {
      this.router.navigate(['/transfers']);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTransfer(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.transferService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (transfer: StockTransfer) => {
          this.transfer.set(transfer);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load transfer');
          this.loading.set(false);
        }
      });
  }

  onEdit(): void {
    if (this.transferId) {
      this.router.navigate(['/transfers', this.transferId, 'edit']);
    }
  }

  onComplete(): void {
    const transfer = this.transfer();
    if (!transfer || (transfer.status !== 'PENDING' && transfer.status !== 'IN_TRANSIT') || !this.transferId) return;

    const itemName = transfer.itemName || transfer.item?.itemName || 'item';
    const fromName = transfer.fromWarehouseName || transfer.fromWarehouse?.warehouseName || 'warehouse';
    const toName = transfer.toWarehouseName || transfer.toWarehouse?.warehouseName || 'warehouse';
    const dialogData: ConfirmDialogData = {
      title: 'Complete Transfer',
      message: `Are you sure you want to complete transfer "${transfer.transferNumber}"? This will move ${transfer.quantity} units of ${itemName} from ${fromName} to ${toName}.`,
      confirmText: 'Complete',
      cancelText: 'Cancel',
      icon: 'check_circle',
      color: 'primary'
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: dialogData,
      width: '450px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && this.transferId) {
        this.completeTransfer(this.transferId);
      }
    });
  }

  onBack(): void {
    this.router.navigate(['/transfers']);
  }

  private completeTransfer(id: number): void {
    this.transferService.completeTransfer(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadTransfer(id);
        }
      });
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getStatusClass(status: TransferStatus): string {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'IN_TRANSIT': return 'status-in-transit';
      case 'COMPLETED': return 'status-completed';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  }

  getStatusIcon(status: TransferStatus): string {
    switch (status) {
      case 'PENDING': return 'hourglass_empty';
      case 'IN_TRANSIT': return 'local_shipping';
      case 'COMPLETED': return 'check_circle';
      case 'CANCELLED': return 'cancel';
      default: return 'help';
    }
  }

  canComplete(): boolean {
    const status = this.transfer()?.status;
    return status === 'PENDING' || status === 'IN_TRANSIT';
  }
}