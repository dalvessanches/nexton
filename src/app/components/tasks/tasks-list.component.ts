import { Component, OnInit, ViewChild, signal, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TableSkeletonComponent } from '../shared/skeleton/table-skeleton.component';

import { Task, TaskStatus, TaskPriority } from '../../models';
import { TaskService } from '../../services';
import { TaskFormComponent, TaskFormData } from './task-form.component';

@Component({
  selector: 'app-tasks-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatCardModule,
    MatTooltipModule,
    MatMenuModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    TableSkeletonComponent
  ],
  templateUrl: './tasks-list.component.html',
  styleUrls: ['./tasks-list.component.scss']
})
export class TasksListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  private taskService = inject(TaskService);
  private dialog = inject(MatDialog);

  private _loading = signal(false);
  private _tasks = signal<Task[]>([]);
  private _totalTasks = signal(0);
  private _searchTerm = signal('');
  private _statusFilter = signal<TaskStatus | ''>('');
  private _priorityFilter = signal<TaskPriority | ''>('');
  private _currentPage = signal(0);
  private _pageSize = signal(10);

  private filter = computed(() => ({
    search: this._searchTerm() || undefined,
    status: this._statusFilter() || undefined,
    priority: this._priorityFilter() || undefined
  }));

  private pagination = computed(() => ({
    page: this._currentPage() + 1,
    pageSize: this._pageSize()
  }));

  isNotLoading = computed(() => !this._loading());
  isInitialLoading = computed(() => this._loading() && this._tasks().length === 0);
  isRefreshing = computed(() => this._loading() && this._tasks().length > 0);
  
  hasSearchTerm = computed(() => this._searchTerm() !== '');
  hasStatusFilter = computed(() => this._statusFilter() !== '');
  hasPriorityFilter = computed(() => this._priorityFilter() !== '');
  hasActiveFilters = computed(() => 
    this._searchTerm() !== '' || 
    this._statusFilter() !== '' || 
    this._priorityFilter() !== ''
  );
  
  isEmptyState = computed(() => !this._loading() && this._tasks().length === 0);
  shouldShowPagination = computed(() => this._totalTasks() > this._pageSize());
  
  loading = this._loading.asReadonly();
  tasks = this._tasks.asReadonly();
  totalTasks = this._totalTasks.asReadonly();
  searchTerm = this._searchTerm.asReadonly();
  statusFilter = this._statusFilter.asReadonly();
  priorityFilter = this._priorityFilter.asReadonly();
  currentPage = this._currentPage.asReadonly();
  pageSize = this._pageSize.asReadonly();
  
  displayedColumns: string[] = ['title', 'status', 'priority', 'requester', 'assignee', 'dueDate', 'actions'];
  dataSource = new MatTableDataSource<Task>();
  
  statusOptions = Object.values(TaskStatus);
  priorityOptions = Object.values(TaskPriority);
  
  pageSizeOptions = [5, 10, 25, 50];

  ngOnInit(): void {
    this.loadTasks();
    
    effect(() => {
      if (this._tasks().length > 0 && !this._loading()) {
        this.loadTasks();
      }
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    
    if (this.paginator) {
      this._currentPage.set(this.paginator.pageIndex);
      this._pageSize.set(this.paginator.pageSize);
    }
  }

  loadTasks(): void {
    this._loading.set(true);
    
    this.taskService.getTasks(this.filter(), undefined, this.pagination()).subscribe({
      next: (result) => {
        this._tasks.set(result.tasks);
        this._totalTasks.set(result.pagination.total);
        this.updateTableData(result.tasks);
        this._loading.set(false);
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
        this._loading.set(false);
      }
    });
  }

  private updateTableData(tasks: Task[]): void {
    this.dataSource.data = tasks;
  }

  updateSearchTerm(term: string): void {
    this._searchTerm.set(term);
    this._currentPage.set(0);
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  updateStatusFilter(status: TaskStatus | ''): void {
    this._statusFilter.set(status);
    this._currentPage.set(0);
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  updatePriorityFilter(priority: TaskPriority | ''): void {
    this._priorityFilter.set(priority);
    this._currentPage.set(0);
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  updatePage(page: number): void {
    this._currentPage.set(page);
  }

  updatePageSize(size: number): void {
    this._pageSize.set(size);
    this._currentPage.set(0);
  }

  clearAllFilters(): void {
    this._searchTerm.set('');
    this._statusFilter.set('');
    this._priorityFilter.set('');
    this._currentPage.set(0);
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  onSearchChange(): void {
  }

  onFilterChange(): void {
  }

  onPageChange(): void {
    if (this.paginator) {
      this.updatePage(this.paginator.pageIndex);
      this.updatePageSize(this.paginator.pageSize);
    }
  }

  openTaskForm(task?: Task): void {
    const dialogData: TaskFormData = {
      task,
      mode: task ? 'edit' : 'create'
    };

    const dialogRef = this.dialog.open(TaskFormComponent, {
      data: dialogData,
      width: '700px',
      maxWidth: '90vw',
      disableClose: false,
      maxHeight: '90vh',
      panelClass: 'task-form-dialog'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this._loading.set(true);
        
        if (task) {
          this.taskService.updateTask(task.id, result).subscribe({
            next: () => {
              this.loadTasks();
            },
            error: (error) => {
              console.error('Error updating task:', error);
              this._loading.set(false);
            }
          });
        } else {
          this.taskService.createTask(result).subscribe({
            next: () => {
              this.loadTasks();
            },
            error: (error) => {
              console.error('Error creating task:', error);
              this._loading.set(false);
            }
          });
        }
      }
    });
  }

  deleteTask(task: Task): void {
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      this._loading.set(true);
      
      this.taskService.deleteTask(task.id).subscribe({
        next: () => {
          this.loadTasks();
        },
        error: (error) => {
          console.error('Error deleting task:', error);
          this._loading.set(false);
        }
      });
    }
  }

  formatDate(date: Date | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString();
  }
}