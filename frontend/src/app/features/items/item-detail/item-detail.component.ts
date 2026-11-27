import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { ItemService } from '../../../core/services/item.service';
import { Item } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-item-detail',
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
  templateUrl: './item-detail.component.html',
  styleUrl: './item-detail.component.scss'
})
export class ItemDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  item = signal<Item | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  itemId: number | null = null;

  constructor(
    private itemService: ItemService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.itemId = +idParam;
      this.loadItem(this.itemId);
    } else {
      this.router.navigate(['/items']);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadItem(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.itemService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (item: Item) => {
          this.item.set(item);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load item');
          this.loading.set(false);
        }
      });
  }

  onEdit(): void {
    if (this.itemId) {
      this.router.navigate(['/items', this.itemId, 'edit']);
    }
  }

  onDelete(): void {
    if (this.itemId && confirm('Are you sure you want to delete this item?')) {
      this.itemService.delete(this.itemId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.router.navigate(['/items']);
          }
        });
    }
  }

  onBack(): void {
    this.router.navigate(['/items']);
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