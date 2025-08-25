import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-table-skeleton',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatCardModule],
  template: `
    <div class="table-skeleton">
      <!-- Header skeleton -->
      <div class="skeleton-header">
        <div class="skeleton-cell" *ngFor="let header of headers; trackBy: trackByIndex"></div>
      </div>
      
      <!-- Row skeletons -->
      <div class="skeleton-row" *ngFor="let row of rowsArray; trackBy: trackByIndex">
        <div class="skeleton-cell" 
             *ngFor="let cell of cellsArray; trackBy: trackByIndex"
             [class]="'cell-' + cell">
        </div>
      </div>
    </div>
  `,
  styles: [`
    .table-skeleton {
      width: 100%;
    }
    
    .skeleton-header {
      display: flex;
      background-color: #f5f5f5;
      border-bottom: 1px solid #e0e0e0;
    }
    
    .skeleton-row {
      display: flex;
      border-bottom: 1px solid #f0f0f0;
      padding: 16px 0;
    }
    
    .skeleton-cell {
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: loading 1.5s infinite;
      border-radius: 4px;
      height: 20px;
      margin: 0 16px;
    }
    
    @keyframes loading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    
    /* Column widths matching the actual table */
    .cell-0 { width: 35%; } /* Title */
    .cell-1 { width: 12%; } /* Status */
    .cell-2 { width: 12%; } /* Priority */
    .cell-3 { width: 12%; } /* Requester */
    .cell-4 { width: 12%; } /* Assignee */
    .cell-5 { width: 12%; } /* Due Date */
    .cell-6 { width: 5%; }  /* Actions */
    
    @media (max-width: 768px) {
      .cell-4, .cell-5 { display: none; } /* Hide assignee and due date on tablet */
    }
    
    @media (max-width: 375px) {
      .cell-2, .cell-4, .cell-5 { display: none; } /* Hide priority, assignee, and due date on mobile */
    }
  `]
})
export class TableSkeletonComponent {
  @Input() rows: number = 5;
  @Input() headers: string[] = ['Title', 'Status', 'Priority', 'Requester', 'Assignee', 'Due Date', 'Actions'];
  @Input() cells: number = 7;

  get rowsArray(): number[] {
    return Array.from({ length: this.rows }, (_, i) => i);
  }

  get cellsArray(): number[] {
    return Array.from({ length: this.cells }, (_, i) => i);
  }

  trackByIndex(index: number): number {
    return index;
  }
} 