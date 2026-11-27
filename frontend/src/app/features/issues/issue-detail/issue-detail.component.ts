import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { StockIssueService } from '../../../core/services/stock-issue.service';
import { StockIssue } from '../../../shared/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-issue-detail',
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
  templateUrl: './issue-detail.component.html',
  styleUrl: './issue-detail.component.scss'
})
export class IssueDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  issue = signal<StockIssue | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  issueId: number | null = null;

  constructor(
    private issueService: StockIssueService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.issueId = +idParam;
      this.loadIssue(this.issueId);
    } else {
      this.router.navigate(['/issues']);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadIssue(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.issueService.getById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (issue: StockIssue) => {
          this.issue.set(issue);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load issue');
          this.loading.set(false);
        }
      });
  }

  onEdit(): void {
    if (this.issueId) {
      this.router.navigate(['/issues', this.issueId, 'edit']);
    }
  }

  onBack(): void {
    this.router.navigate(['/issues']);
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}