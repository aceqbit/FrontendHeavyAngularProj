import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface GridData {
  id: number;
  name: string;
  email: string;
  status: 'online' | 'offline' | 'away';
  progress: number;
  lastLogin: string;
  isEditing?: boolean;
}

@Component({
  selector: 'app-data-grid',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="grid-container">
      <div class="grid-header flex-between">
        <div class="search-box">
          <input 
            type="text" 
            placeholder="Search records..." 
            [(ngModel)]="searchQuery" 
            (input)="updateSearch()"
          >
        </div>
        <div class="stats flex-between">
          <span class="count">{{ filteredData().length }} Records found</span>
          <button class="btn-primary" (click)="generateData()">Refresh Data</button>
        </div>
      </div>

      <div class="table-wrapper glass-card">
        <table class="ultra-table">
          <thead>
            <tr>
              <th (click)="toggleSort('id')">ID <span>{{ getSortIcon('id') }}</span></th>
              <th (click)="toggleSort('name')">User <span>{{ getSortIcon('name') }}</span></th>
              <th (click)="toggleSort('status')">Status <span>{{ getSortIcon('status') }}</span></th>
              <th (click)="toggleSort('progress')">Health <span>{{ getSortIcon('progress') }}</span></th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of filteredData()" class="animate-fade-in">
              <td>#{{ item.id }}</td>
              <td>
                <div class="user-cell">
                  <div class="avatar-small" [style.background]="item.status === 'online' ? 'var(--success)' : 'var(--text-dim)'"></div>
                  <div class="user-info">
                    <input *ngIf="item.isEditing" [(ngModel)]="item.name" class="inline-edit">
                    <span *ngIf="!item.isEditing" class="name">{{ item.name }}</span>
                    <span class="email">{{ item.email }}</span>
                  </div>
                </div>
              </td>
              <td>
                <span class="status-badge" [ngClass]="item.status">
                  {{ item.status.toUpperCase() }}
                </span>
              </td>
              <td>
                <div class="progress-bar-container">
                  <div class="progress-bar" [style.width.%]="item.progress"></div>
                  <span class="progress-val">{{ item.progress }}%</span>
                </div>
              </td>
              <td>
                <div class="actions">
                  <button class="btn-icon" (click)="item.isEditing = !item.isEditing">
                    {{ item.isEditing ? '💾' : '✏️' }}
                  </button>
                  <button class="btn-icon delete" (click)="deleteRow(item.id)">🗑️</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .grid-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
      height: 100%;
    }

    .grid-header {
      padding: 0 4px;
    }

    .search-box input {
      width: 300px;
    }

    .count {
      font-size: 13px;
      color: var(--text-muted);
      margin-right: 20px;
    }

    .table-wrapper {
      flex: 1;
      overflow: auto;
      border-radius: 16px;
    }

    .ultra-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    .ultra-table th {
      padding: 20px;
      background: rgba(255, 255, 255, 0.03);
      color: var(--text-muted);
      font-weight: 700;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
      cursor: pointer;
      position: sticky;
      top: 0;
      z-index: 10;
      backdrop-filter: blur(10px);
    }

    .ultra-table th:hover {
      color: white;
      background: rgba(255, 255, 255, 0.05);
    }

    .ultra-table td {
      padding: 16px 20px;
      border-bottom: 1px solid var(--glass-border);
      font-size: 14px;
    }

    .ultra-table tr:hover td {
      background: rgba(255, 255, 255, 0.02);
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar-small {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      box-shadow: 0 0 10px currentColor;
    }

    .user-info {
      display: flex;
      flex-direction: column;
    }

    .user-info .name { font-weight: 600; }
    .user-info .email { font-size: 11px; color: var(--text-dim); }

    .inline-edit {
      padding: 4px 8px;
      font-size: 14px;
      width: 150px;
    }

    .status-badge {
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.5px;
    }

    .status-badge.online { background: rgba(16, 185, 129, 0.1); color: var(--success); }
    .status-badge.offline { background: rgba(148, 163, 184, 0.1); color: var(--text-muted); }
    .status-badge.away { background: rgba(245, 158, 11, 0.1); color: var(--warning); }

    .progress-bar-container {
      width: 100%;
      background: rgba(255, 255, 255, 0.05);
      height: 6px;
      border-radius: 3px;
      position: relative;
      overflow: hidden;
    }

    .progress-bar {
      height: 100%;
      background: linear-gradient(90deg, var(--primary), var(--secondary));
      box-shadow: 0 0 10px var(--primary-glow);
    }

    .progress-val {
      position: absolute;
      right: 0;
      top: -18px;
      font-size: 10px;
      color: var(--text-dim);
    }

    .actions {
      display: flex;
      gap: 8px;
    }

    .btn-icon {
      background: transparent;
      border: 1px solid var(--glass-border);
      width: 32px;
      height: 32px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s;
    }

    .btn-icon:hover {
      background: rgba(255, 255, 255, 0.05);
      border-color: var(--primary);
    }

    .btn-icon.delete:hover { border-color: var(--accent); color: var(--accent); }
  `]
})
export class DataGridComponent {
  data = signal<GridData[]>([]);
  searchQuery = '';
  sortKey = signal<keyof GridData>('id');
  sortDirection = signal<'asc' | 'desc'>('asc');

  filteredData = computed(() => {
    let result = this.data().filter(item => 
      item.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      item.email.toLowerCase().includes(this.searchQuery.toLowerCase())
    );

    const key = this.sortKey();
    const dir = this.sortDirection();

    return result.sort((a, b) => {
      const valA = a[key] as any;
      const valB = b[key] as any;
      if (valA < valB) return dir === 'asc' ? -1 : 1;
      if (valA > valB) return dir === 'asc' ? 1 : -1;
      return 0;
    });
  });

  constructor() {
    this.generateData();
  }

  generateData() {
    const names = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta'];
    const newData: GridData[] = Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      name: `${names[i % names.length]} System ${i + 1}`,
      email: `node-${i + 1}@ultra.io`,
      status: i % 3 === 0 ? 'online' : i % 3 === 1 ? 'offline' : 'away',
      progress: Math.floor(Math.random() * 100),
      lastLogin: new Date().toISOString()
    }));
    this.data.set(newData);
  }

  toggleSort(key: keyof GridData) {
    if (this.sortKey() === key) {
      this.sortDirection.update(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortKey.set(key);
      this.sortDirection.set('asc');
    }
  }

  getSortIcon(key: string) {
    if (this.sortKey() !== key) return '↕️';
    return this.sortDirection() === 'asc' ? '↑' : '↓';
  }

  updateSearch() {
    // Computed signal handles this automatically
  }

  deleteRow(id: number) {
    this.data.update(d => d.filter(item => item.id !== id));
  }
}
