import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="users-container">
      <h1>Users</h1>
      <p>Users management coming soon...</p>
    </div>
  `,
  styles: [`
    .users-container {
      padding: 2rem;
    }
  `]
})
export class UsersComponent {} 