import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule } from '@angular/material/dialog';

import { TasksListComponent } from './tasks-list.component';
import { TaskService } from '../../services/task.service';
import { TaskStatus, TaskPriority } from '../../models/task.model';

describe('TasksListComponent', () => {
  let component: TasksListComponent;
  let fixture: ComponentFixture<TasksListComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('TaskService', ['getTasks', 'deleteTask']);
    
    await TestBed.configureTestingModule({
      imports: [
        TasksListComponent,
        NoopAnimationsModule,
        FormsModule,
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
        MatDialogModule
      ],
      providers: [
        { provide: TaskService, useValue: spy }
      ]
    }).compileComponents();

    mockTaskService = TestBed.inject(TaskService) as jasmine.SpyObj<TaskService>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TasksListComponent);
    component = fixture.componentInstance;
    
    // Mock the service response
    mockTaskService.getTasks.and.returnValue({
      subscribe: (observer: any) => {
        observer.next({
          tasks: [
            {
              id: '1',
              title: 'Test Task',
              description: 'Test Description',
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              requester: 'Test User',
              assignee: 'Test Assignee',
              createdAt: new Date(),
              updatedAt: new Date(),
              tags: ['test', 'demo']
            }
          ],
          pagination: {
            page: 1,
            pageSize: 10,
            total: 1,
            totalPages: 1
          }
        });
      }
    } as any);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load tasks on init', () => {
    fixture.detectChanges();
    expect(mockTaskService.getTasks).toHaveBeenCalled();
    expect(component.dataSource.data.length).toBe(1);
  });

  it('should filter tasks when search term changes', () => {
    fixture.detectChanges();
    component.searchTerm = 'test';
    component.onSearchChange();
    expect(mockTaskService.getTasks).toHaveBeenCalledTimes(2);
  });

  it('should filter tasks when status filter changes', () => {
    fixture.detectChanges();
    component.statusFilter = TaskStatus.IN_PROGRESS;
    component.onFilterChange();
    expect(mockTaskService.getTasks).toHaveBeenCalledTimes(2);
  });

  it('should get correct status color', () => {
    expect(component.getStatusColor(TaskStatus.TODO)).toBe('primary');
    expect(component.getStatusColor(TaskStatus.DONE)).toBe('success');
    expect(component.getStatusColor(TaskStatus.REVIEW)).toBe('warn');
  });

  it('should get correct priority color', () => {
    expect(component.getPriorityColor(TaskPriority.LOW)).toBe('primary');
    expect(component.getPriorityColor(TaskPriority.HIGH)).toBe('warn');
    expect(component.getPriorityColor(TaskPriority.URGENT)).toBe('warn');
  });

  it('should format date correctly', () => {
    const testDate = new Date('2024-01-15');
    expect(component.formatDate(testDate)).toBe('1/15/2024');
    expect(component.formatDate(undefined)).toBe('-');
  });
}); 