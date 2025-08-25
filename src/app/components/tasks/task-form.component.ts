import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

import { Task, TaskStatus, TaskPriority } from '../../models';

export interface TaskFormData {
  task?: Task;
  mode: 'create' | 'edit';
}

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss']
})
export class TaskFormComponent implements OnInit {
  taskForm: FormGroup;
  loading = false;
  
  statusOptions = Object.values(TaskStatus);
  priorityOptions = Object.values(TaskPriority);
  
  mode: 'create' | 'edit';
  task?: Task;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<TaskFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TaskFormData
  ) {
    this.mode = data.mode;
    this.task = data.task;
    
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      status: [TaskStatus.TODO, Validators.required],
      priority: [TaskPriority.MEDIUM, Validators.required],
      requester: ['', Validators.required],
      assignee: [''],
      dueDate: [null],
      tags: [[]]
    });
  }

  ngOnInit(): void {
    if (this.task && this.mode === 'edit') {
      this.taskForm.patchValue({
        title: this.task.title,
        description: this.task.description,
        status: this.task.status,
        priority: this.task.priority,
        requester: this.task.requester,
        assignee: this.task.assignee || '',
        dueDate: this.task.dueDate ? new Date(this.task.dueDate) : null,
        tags: this.task.tags || []
      });
    }
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      this.loading = true;
      
      const formValue = this.taskForm.value;
      const taskData = {
        ...formValue,
        dueDate: formValue.dueDate || undefined,
        tags: formValue.tags || []
      };
      this.loading = false;
      this.dialogRef.close(taskData);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  addTag(event: any): void {
    const value = (event.value || '').trim();
    if (value) {
      const currentTags = this.taskForm.get('tags')?.value || [];
      if (!currentTags.includes(value)) {
        this.taskForm.patchValue({ tags: [...currentTags, value] });
      }
      event.chipInput?.clear();
    }
  }

  removeTag(tag: string): void {
    const currentTags = this.taskForm.get('tags')?.value || [];
    const updatedTags = currentTags.filter((t: string) => t !== tag);
    this.taskForm.patchValue({ tags: updatedTags });
  }

  getErrorMessage(controlName: string): string {
    const control = this.taskForm.get(controlName);
    if (control?.hasError('required')) {
      return `${controlName.charAt(0).toUpperCase() + controlName.slice(1)} is required`;
    }
    if (control?.hasError('minlength')) {
      const requiredLength = control.getError('minlength').requiredLength;
      return `${controlName.charAt(0).toUpperCase() + controlName.slice(1)} must be at least ${requiredLength} characters`;
    }
    return '';
  }
} 