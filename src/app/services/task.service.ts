import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map, tap, catchError } from 'rxjs/operators';
import { Task, TaskFilter, TaskSort, PaginationInfo, TaskStatus, TaskPriority } from '../models';
import { MockData, MockTask } from '../models/mock-data.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasks: Task[] = [];

  private tasksSubject = new BehaviorSubject<Task[]>(this.tasks);

  constructor(private http: HttpClient) {
    this.loadTasksFromFile();
  }

  private loadTasksFromFile(): void {
    console.log('Loading tasks from file...');
    this.http.get<MockData>('assets/data/tasks.mock.json')
      .pipe(
        tap(data => console.log('Raw data received:', data)),
        map(data => data.tasks || []),
        tap(tasks => console.log('Tasks extracted:', tasks)),
        map(tasks => tasks.map((task: MockTask) => this.mapMockTaskToTask(task))),
        tap(tasks => {
          console.log('Mapped tasks:', tasks);
          this.tasks = tasks;
          this.tasksSubject.next(tasks);
        }),
        catchError(error => {
          console.error('Error loading tasks from file:', error);
          // Fallback to empty array if file loading fails
          this.tasks = [];
          this.tasksSubject.next([]);
          return of([]);
        })
      )
      .subscribe();
  }

  private mapMockTaskToTask(mockTask: MockTask): Task {
    return {
      id: mockTask.uid,
      title: mockTask.title,
      description: mockTask.description,
      status: this.mapStatus(mockTask.status),
      priority: this.mapPriority(mockTask.priority),
      requester: mockTask.assignee?.name || 'Unassigned',
      assignee: mockTask.assignee?.name || undefined,
      createdAt: new Date(mockTask.createdAt),
      updatedAt: new Date(mockTask.updatedAt),
      dueDate: mockTask.dueDate ? new Date(mockTask.dueDate) : undefined,
      tags: mockTask.tags || []
    };
  }

  private mapStatus(mockStatus: string): TaskStatus {
    const statusMap: { [key: string]: TaskStatus } = {
      'Backlog': TaskStatus.TODO,
      'Pending': TaskStatus.TODO,
      'In Progress': TaskStatus.IN_PROGRESS,
      'In Review': TaskStatus.REVIEW,
      'Done': TaskStatus.DONE
    };
    return statusMap[mockStatus] || TaskStatus.TODO;
  }

  private mapPriority(mockPriority: string): TaskPriority {
    const priorityMap: { [key: string]: TaskPriority } = {
      'Low': TaskPriority.LOW,
      'Medium': TaskPriority.MEDIUM,
      'High': TaskPriority.HIGH,
      'Critical': TaskPriority.URGENT
    };
    return priorityMap[mockPriority] || TaskPriority.MEDIUM;
  }

  getTasks(
    filter: TaskFilter = {},
    sort: TaskSort = { field: 'createdAt', direction: 'desc' },
    pagination: { page: number; pageSize: number } = { page: 1, pageSize: 10 }
  ): Observable<{ tasks: Task[]; pagination: PaginationInfo }> {
    return this.tasksSubject.pipe(
      map(tasks => this.filterTasks(tasks, filter)),
      map(tasks => this.sortTasks(tasks, sort)),
      map(tasks => this.paginateTasks(tasks, pagination)),
      delay(1500) // Simulate API delay - increased to show skeleton
    );
  }

  getTaskById(id: string): Observable<Task | undefined> {
    return this.tasksSubject.pipe(
      map(tasks => tasks.find(task => task.id === id)),
      delay(200)
    );
  }

  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Observable<Task> {
    const newTask: Task = {
      ...task,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const currentTasks = this.tasksSubject.value;
    this.tasksSubject.next([...currentTasks, newTask]);
    
    return of(newTask).pipe(delay(300));
  }

  updateTask(id: string, updates: Partial<Task>): Observable<Task> {
    const currentTasks = this.tasksSubject.value;
    const taskIndex = currentTasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      throw new Error('Task not found');
    }

    const updatedTask: Task = {
      ...currentTasks[taskIndex],
      ...updates,
      updatedAt: new Date()
    };

    currentTasks[taskIndex] = updatedTask;
    this.tasksSubject.next([...currentTasks]);
    
    return of(updatedTask).pipe(delay(300));
  }

  deleteTask(id: string): Observable<boolean> {
    const currentTasks = this.tasksSubject.value;
    const filteredTasks = currentTasks.filter(task => task.id !== id);
    this.tasksSubject.next(filteredTasks);
    
    return of(true).pipe(delay(300));
  }

  private filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
    return tasks.filter(task => {
      if (filter.search) {
        const searchLower = filter.search.toLowerCase();
        const matchesSearch = 
          task.title.toLowerCase().includes(searchLower) ||
          task.description.toLowerCase().includes(searchLower) ||
          task.requester.toLowerCase().includes(searchLower) ||
          (task.assignee && task.assignee.toLowerCase().includes(searchLower));
        
        if (!matchesSearch) return false;
      }

      if (filter.status && task.status !== filter.status) return false;
      if (filter.priority && task.priority !== filter.priority) return false;
      if (filter.requester && task.requester !== filter.requester) return false;
      if (filter.assignee && task.assignee !== filter.assignee) return false;

      return true;
    });
  }

  private sortTasks(tasks: Task[], sort: TaskSort): Task[] {
    return [...tasks].sort((a, b) => {
      const aValue = a[sort.field];
      const bValue = b[sort.field];

      if (aValue === bValue) return 0;

      let comparison = 0;
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      }

      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }

  private paginateTasks(tasks: Task[], pagination: { page: number; pageSize: number }): { tasks: Task[]; pagination: PaginationInfo } {
    const { page, pageSize } = pagination;
    const total = tasks.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedTasks = tasks.slice(startIndex, endIndex);

    return {
      tasks: paginatedTasks,
      pagination: {
        page,
        pageSize,
        total,
        totalPages
      }
    };
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
} 