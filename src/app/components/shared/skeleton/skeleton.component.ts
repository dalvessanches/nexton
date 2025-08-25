import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <div class="skeleton-container" [class]="type">
      <div class="skeleton-item" 
           *ngFor="let item of itemsArray; trackBy: trackByIndex"
           [style.width]="width"
           [style.height]="height">
      </div>
    </div>
  `,
  styles: [`
    .skeleton-container {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .skeleton-container.horizontal {
      flex-direction: row;
      align-items: center;
    }
    
    .skeleton-item {
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: loading 1.5s infinite;
      border-radius: 4px;
    }
    
    @keyframes loading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    
    .skeleton-container.table-row .skeleton-item {
      height: 20px;
      margin: 8px 0;
    }
    
    .skeleton-container.table-row .skeleton-item:nth-child(1) { width: 40%; }
    .skeleton-container.table-row .skeleton-item:nth-child(2) { width: 15%; }
    .skeleton-container.table-row .skeleton-item:nth-child(3) { width: 15%; }
    .skeleton-container.table-row .skeleton-item:nth-child(4) { width: 15%; }
    .skeleton-container.table-row .skeleton-item:nth-child(5) { width: 15%; }
    
    .skeleton-container.card .skeleton-item {
      height: 16px;
      margin: 4px 0;
    }
    
    .skeleton-container.card .skeleton-item:nth-child(1) { width: 60%; }
    .skeleton-container.card .skeleton-item:nth-child(2) { width: 100%; }
    .skeleton-container.card .skeleton-item:nth-child(3) { width: 40%; }
  `]
})
export class SkeletonComponent {
  @Input() type: 'table-row' | 'card' | 'horizontal' = 'table-row';
  @Input() items: number = 5;
  @Input() width: string = '100%';
  @Input() height: string = '16px';

  get itemsArray(): number[] {
    return Array.from({ length: this.items }, (_, i) => i);
  }

  trackByIndex(index: number): number {
    return index;
  }
} 