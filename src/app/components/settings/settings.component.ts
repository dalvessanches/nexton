import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="settings-container">
      <h1>Settings</h1>
      <p>Application settings coming soon...</p>
    </div>
  `,
  styles: [`
    .settings-container {
      padding: 2rem;
    }
  `]
})
export class SettingsComponent {} 