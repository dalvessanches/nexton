import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

import { TasksListComponent } from './tasks-list.component';
import { TaskService } from '../../services';
import { Task, TaskStatus, TaskPriority } from '../../models';
import { TaskFormComponent } from './task-form.component';

describe('TasksListComponent', () => {
  let component: TasksListComponent;
  let fixture: ComponentFixture<TasksListComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockDialog: jasmine.SpyObj<MatDialog>;

  const mockTasks: Task[] = [
    {
      id: '1',
      title: 'Test Task 1',
      description: 'Test Description 1',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      requester: 'John Doe',
      assignee: 'Jane Smith',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      dueDate: new Date('2024-12-31'),
      tags: ['test', 'angular']
    },
    {
      id: '2',
      title: 'Test Task 2',
      description: 'Test Description 2',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      requester: 'Jane Smith',
      assignee: undefined,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
      dueDate: undefined,
      tags: ['frontend', 'testing']
    }
  ];

  const mockTaskResponse = {
    tasks: mockTasks,
    pagination: {
      page: 1,
      pageSize: 10,
      total: 2,
      totalPages: 1
    }
  };

  beforeEach(async () => {
    mockTaskService = jasmine.createSpyObj('TaskService', [
      'getTasks',
      'createTask',
      'updateTask',
      'deleteTask'
    ]);

    mockDialog = jasmine.createSpyObj('MatDialog', ['open']);

    await TestBed.configureTestingModule({
      imports: [
        NoopAnimationsModule,
        MatDialogModule,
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
        MatProgressSpinnerModule,
        FormsModule
      ],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        { provide: MatDialog, useValue: mockDialog }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TasksListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should initialize with default values', () => {
      expect(component.isNotLoading()).toBe(true);
      expect(component.hasActiveFilters()).toBe(false);
      expect(component.isEmptyState()).toBe(true);
      expect(component.shouldShowPagination()).toBe(false);
    });
  });

  describe('Loading States', () => {
    it('should show loading state when loading tasks', fakeAsync(() => {
      mockTaskService.getTasks.and.returnValue(of(mockTaskResponse));
      
      component.loadTasks();
      expect(component.loading()).toBe(true);
      
      tick();
      expect(component.loading()).toBe(false);
    }));

    it('should show initial loading state when no tasks', () => {
      expect(component.isInitialLoading()).toBe(false);
      
      component['_loading'].set(true);
      expect(component.isInitialLoading()).toBe(true);
    });

    it('should show refreshing state when loading with existing tasks', () => {
      component['_tasks'].set(mockTasks);
      component['_loading'].set(true);
      
      expect(component.isRefreshing()).toBe(true);
    });
  });

  describe('Filter Management', () => {
    it('should update search term and reset pagination', () => {
      const searchTerm = 'test search';
      component.updateSearchTerm(searchTerm);
      
      expect(component.searchTerm()).toBe(searchTerm);
      expect(component.currentPage()).toBe(0);
    });

    it('should update status filter and reset pagination', () => {
      const status = TaskStatus.IN_PROGRESS;
      component.updateStatusFilter(status);
      
      expect(component.statusFilter()).toBe(status);
      expect(component.currentPage()).toBe(0);
    });

    it('should update priority filter and reset pagination', () => {
      const priority = TaskPriority.HIGH;
      component.updatePriorityFilter(priority);
      
      expect(component.priorityFilter()).toBe(priority);
      expect(component.currentPage()).toBe(0);
    });

    it('should clear all filters', () => {
      component['_searchTerm'].set('test');
      component['_statusFilter'].set(TaskStatus.IN_PROGRESS);
      component['_priorityFilter'].set(TaskPriority.HIGH);
      
      component.clearAllFilters();
      
      expect(component.searchTerm()).toBe('');
      expect(component.statusFilter()).toBe('');
      expect(component.priorityFilter()).toBe('');
      expect(component.currentPage()).toBe(0);
    });

    it('should detect active filters', () => {
      expect(component.hasActiveFilters()).toBe(false);
      
      component['_searchTerm'].set('test');
      expect(component.hasActiveFilters()).toBe(true);
      
      component['_searchTerm'].set('');
      component['_statusFilter'].set(TaskStatus.IN_PROGRESS);
      expect(component.hasActiveFilters()).toBe(true);
    });
  });

  describe('Pagination', () => {
    it('should update page and page size', () => {
      component.updatePage(2);
      component.updatePageSize(25);
      
      expect(component.currentPage()).toBe(2);
      expect(component.pageSize()).toBe(25);
    });

    it('should show pagination when total tasks exceed page size', () => {
      component['_totalTasks'].set(15);
      component['_pageSize'].set(10);
      
      expect(component.shouldShowPagination()).toBe(true);
    });

    it('should handle page change events', () => {
      const mockPaginator = {
        pageIndex: 2,
        pageSize: 25
      };
      
      component.paginator = mockPaginator as any;
      component.onPageChange();
      
      expect(component.currentPage()).toBe(2);
      expect(component.pageSize()).toBe(25);
    });
  });

  describe('Task Form Modal', () => {
    let mockDialogRef: jasmine.SpyObj<MatDialogRef<any>>;

    beforeEach(() => {
      mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      mockDialogRef.afterClosed.and.returnValue(of(undefined));
      mockDialog.open.and.returnValue(mockDialogRef);
    });

    it('should open create task modal', () => {
      component.openTaskForm();
      
      expect(mockDialog.open).toHaveBeenCalledWith(
        TaskFormComponent,
        jasmine.objectContaining({
          data: { task: undefined, mode: 'create' },
          width: '700px'
        })
      );
    });

    it('should open edit task modal', () => {
      const task = mockTasks[0];
      component.openTaskForm(task);
      
      expect(mockDialog.open).toHaveBeenCalledWith(
        TaskFormComponent,
        jasmine.objectContaining({
          data: { task, mode: 'edit' },
          width: '700px'
        })
      );
    });

    it('should create new task when modal returns data', fakeAsync(() => {
      const newTaskData = {
        title: 'New Task',
        description: 'New Description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        requester: 'New User',
        assignee: '',
        dueDate: undefined,
        tags: []
      };

      const createdTask: Task = {
        ...newTaskData,
        id: '3',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTaskService.createTask.and.returnValue(of(createdTask));
      mockDialogRef.afterClosed.and.returnValue(of(newTaskData));
      
      component.openTaskForm();
      tick();
      
      expect(mockTaskService.createTask).toHaveBeenCalledWith(newTaskData);
    }));

    it('should update existing task when modal returns data', fakeAsync(() => {
      const task = mockTasks[0];
      const updatedData = { ...task, title: 'Updated Title' };

      mockTaskService.updateTask.and.returnValue(of(updatedData));
      mockDialogRef.afterClosed.and.returnValue(of(updatedData));
      
      component.openTaskForm(task);
      tick();
      
      expect(mockTaskService.updateTask).toHaveBeenCalledWith(task.id, updatedData);
    }));

    it('should reload tasks after successful create', fakeAsync(() => {
      spyOn(component, 'loadTasks');
      mockTaskService.createTask.and.returnValue(of(mockTasks[0]));
      mockDialogRef.afterClosed.and.returnValue(of({ title: 'New Task' }));
      
      component.openTaskForm();
      tick();
      
      expect(component.loadTasks).toHaveBeenCalled();
    }));

    it('should reload tasks after successful update', fakeAsync(() => {
      spyOn(component, 'loadTasks');
      const task = mockTasks[0];
      mockTaskService.updateTask.and.returnValue(of(task));
      mockDialogRef.afterClosed.and.returnValue(of({ title: 'Updated Task' }));
      
      component.openTaskForm(task);
      tick();
      
      expect(component.loadTasks).toHaveBeenCalled();
    }));

    it('should handle service errors gracefully', fakeAsync(() => {
      const task = mockTasks[0];
      mockTaskService.updateTask.and.returnValue(throwError(() => new Error('Update failed')));
      mockDialogRef.afterClosed.and.returnValue(of({ title: 'Updated Task' }));
      
      spyOn(console, 'error');
      
      component.openTaskForm(task);
      tick();
      
      expect(console.error).toHaveBeenCalledWith('Error updating task:', jasmine.any(Error));
      expect(component.loading()).toBe(false);
    }));
  });

  describe('Task Deletion', () => {
    it('should delete task when confirmed', fakeAsync(() => {
      const task = mockTasks[0];
      mockTaskService.deleteTask.and.returnValue(of(true));
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(component, 'loadTasks');
      
      component.deleteTask(task);
      tick();
      
      expect(mockTaskService.deleteTask).toHaveBeenCalledWith(task.id);
      expect(component.loadTasks).toHaveBeenCalled();
    }));

    it('should not delete task when not confirmed', () => {
      const task = mockTasks[0];
      spyOn(window, 'confirm').and.returnValue(false);
      
      component.deleteTask(task);
      
      expect(mockTaskService.deleteTask).not.toHaveBeenCalled();
    });

    it('should handle delete errors gracefully', fakeAsync(() => {
      const task = mockTasks[0];
      mockTaskService.deleteTask.and.returnValue(throwError(() => new Error('Delete failed')));
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(console, 'error');
      
      component.deleteTask(task);
      tick();
      
      expect(console.error).toHaveBeenCalledWith('Error deleting task:', jasmine.any(Error));
      expect(component.loading()).toBe(false);
    }));
  });

  describe('Data Loading', () => {
    it('should load tasks successfully', fakeAsync(() => {
      mockTaskService.getTasks.and.returnValue(of(mockTaskResponse));
      
      component.loadTasks();
      tick();
      
      expect(component.tasks()).toEqual(mockTasks);
      expect(component.totalTasks()).toBe(2);
      expect(component.loading()).toBe(false);
    }));

    it('should handle loading errors gracefully', fakeAsync(() => {
      mockTaskService.getTasks.and.returnValue(throwError(() => new Error('Load failed')));
      spyOn(console, 'error');
      
      component.loadTasks();
      tick();
      
      expect(console.error).toHaveBeenCalledWith('Error loading tasks:', jasmine.any(Error));
      expect(component.loading()).toBe(false);
    }));

    it('should update table data source', fakeAsync(() => {
      mockTaskService.getTasks.and.returnValue(of(mockTaskResponse));
      
      component.loadTasks();
      tick();
      
      expect(component.dataSource.data).toEqual(mockTasks);
    }));
  });

  describe('Computed Signals', () => {
    it('should compute filter object correctly', () => {
      component['_searchTerm'].set('test');
      component['_statusFilter'].set(TaskStatus.IN_PROGRESS);
      component['_priorityFilter'].set(TaskPriority.HIGH);
      
      const filter = component['filter']();
      
      expect(filter.search).toBe('test');
      expect(filter.status).toBe(TaskStatus.IN_PROGRESS);
      expect(filter.priority).toBe(TaskPriority.HIGH);
    });

    it('should compute pagination object correctly', () => {
      component['_currentPage'].set(2);
      component['_pageSize'].set(25);
      
      const pagination = component['pagination']();
      
      expect(pagination.page).toBe(3);
      expect(pagination.pageSize).toBe(25);
    });

    it('should compute empty state correctly', () => {
      expect(component.isEmptyState()).toBe(true);
      
      component['_tasks'].set(mockTasks);
      expect(component.isEmptyState()).toBe(false);
      
      component['_loading'].set(true);
      expect(component.isEmptyState()).toBe(false);
    });
  });

  describe('ViewChild Integration', () => {
    it('should set paginator and sort after view init', () => {
      const mockPaginator = { 
        pageIndex: 0, 
        pageSize: 10,
        firstPage: () => {},
        length: 0,
        pageSizeOptions: [5, 10, 25, 50]
      } as any;
      const mockSort = {} as any;
      
      component.paginator = mockPaginator;
      component.sort = mockSort;
      
      component.ngAfterViewInit();
      
      expect(component.dataSource.paginator).toBe(mockPaginator);
      expect(component.dataSource.sort).toBe(mockSort);
    });

    it('should set initial pagination values', () => {
      const mockPaginator = { 
        pageIndex: 2, 
        pageSize: 25,
        firstPage: () => {},
        length: 0,
        pageSizeOptions: [5, 10, 25, 50]
      } as any;
      component.paginator = mockPaginator;
      
      component.ngAfterViewInit();
      
      expect(component.currentPage()).toBe(2);
      expect(component.pageSize()).toBe(25);
    });
  });
}); 