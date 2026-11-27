import { Component, input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule],
  templateUrl: './loading-spinner.component.html',
  styleUrl: './loading-spinner.component.scss'
})
export class LoadingSpinnerComponent {
  diameter = input<number>(40);
  mode = input<'determinate' | 'indeterminate'>('indeterminate');
  value = input<number>(0);
  color = input<'primary' | 'accent' | 'warn'>('primary');
  overlay = input<boolean>(false);
  message = input<string>('Loading...');
}