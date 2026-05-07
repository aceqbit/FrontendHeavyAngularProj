import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayoutManagerComponent } from './components/layout-manager/layout-manager.component';
import { DataGridComponent } from './components/data-grid/data-grid.component';
import { CalendarComponent } from './components/calendar/calendar.component';
import { WorkflowDesignerComponent } from './components/workflow-designer/workflow-designer.component';

type ViewType = 'dashboard' | 'layout' | 'grid' | 'calendar' | 'workflow';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    LayoutManagerComponent, 
    DataGridComponent, 
    CalendarComponent,
    WorkflowDesignerComponent
  ],
  template: `
    <div class="app-container">
      <!-- Sidebar -->
      <aside class="sidebar glass-card">
        <div class="brand">
          <div class="logo-icon"></div>
          <h1 class="gradient-text-primary">ULTRA<span>UI</span></h1>
        </div>
        
        <nav class="nav-menu">
          <button 
            *ngFor="let item of navItems" 
            (click)="currentView.set(item.id)"
            [class.active]="currentView() === item.id"
            class="nav-btn"
          >
            <span class="icon">{{ item.icon }}</span>
            <span class="label">{{ item.label }}</span>
            <div class="active-indicator" *ngIf="currentView() === item.id"></div>
          </button>
        </nav>

        <div class="user-pill glass-card">
          <div class="avatar">AS</div>
          <div class="info">
            <p class="name">Ashwin S</p>
            <p class="role">Lead Architect</p>
          </div>
        </div>
      </aside>

      <!-- Main Content Area -->
      <main class="main-content">
        <header class="content-header flex-between">
          <div class="title-group">
            <p class="breadcrumb">SYSTEM / {{ currentView().toUpperCase() }}</p>
            <h2 class="animate-fade-in">{{ getActiveNavItem()?.label }}</h2>
          </div>
          
          <div class="action-group">
            <button class="btn-secondary">Settings</button>
            <button class="btn-primary">
              <span>Deploy</span>
              <span class="icon">🚀</span>
            </button>
          </div>
        </header>

        <!-- Dynamic Component Loading Area -->
        <div class="viewport glass-card animate-fade-in">
          <ng-container [ngSwitch]="currentView()">
            <div *ngSwitchCase="'dashboard'" class="placeholder-view">
              <h3 class="gradient-text-primary">System Dashboard</h3>
              <p>Welcome to the ultimate heavy-styling Angular interface. Select a component from the sidebar to explore.</p>
              <div class="grid-demo">
                <div class="stat-box glass-card" *ngFor="let i of [1,2,3,4]">
                  <p class="stat-label">Metric {{i}}</p>
                  <p class="stat-value">{{i * 24.5}}%</p>
                </div>
              </div>
            </div>

            <div *ngSwitchCase="'layout'">
              <app-layout-manager></app-layout-manager>
            </div>

            <div *ngSwitchCase="'grid'">
              <app-data-grid></app-data-grid>
            </div>

            <div *ngSwitchCase="'calendar'">
              <app-calendar></app-calendar>
            </div>

            <div *ngSwitchCase="'workflow'" style="height: 100%;">
              <app-workflow-designer></app-workflow-designer>
            </div>
            
            <div *ngSwitchDefault class="placeholder-view">
              <div class="loader-spinner"></div>
              <p>Component [{{ currentView() }}] is being initialized...</p>
            </div>
          </ng-container>
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      width: 100vw;
    }

    .app-container {
      display: grid;
      grid-template-columns: 280px 1fr;
      height: 100vh;
      padding: 24px;
      gap: 24px;
      background: radial-gradient(circle at 0% 0%, rgba(139, 92, 246, 0.05) 0%, transparent 50%);
    }

    /* Sidebar Styles */
    .sidebar {
      display: flex;
      flex-direction: column;
      padding: 32px 20px;
      gap: 40px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 12px;
    }

    .logo-icon {
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      border-radius: 8px;
      box-shadow: 0 0 15px var(--primary-glow);
    }

    .brand h1 {
      font-size: 22px;
      letter-spacing: -1px;
    }

    .brand h1 span {
      font-weight: 300;
      opacity: 0.7;
    }

    .nav-menu {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }

    .nav-btn {
      background: transparent;
      border: none;
      padding: 14px 16px;
      border-radius: 12px;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      width: 100%;
      text-align: left;
    }

    .nav-btn:hover {
      color: white;
      background: rgba(255, 255, 255, 0.05);
    }

    .nav-btn.active {
      color: white;
      background: rgba(139, 92, 246, 0.1);
    }

    .active-indicator {
      position: absolute;
      left: 0;
      top: 25%;
      height: 50%;
      width: 4px;
      background: var(--primary);
      border-radius: 0 4px 4px 0;
      box-shadow: 0 0 10px var(--primary);
    }

    .user-pill {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: rgba(255, 255, 255, 0.03);
    }

    .avatar {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, var(--secondary), var(--primary));
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 14px;
    }

    .info .name { font-weight: 600; font-size: 14px; }
    .info .role { font-size: 11px; color: var(--text-dim); }

    /* Main Content Styles */
    .main-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .content-header {
      padding: 12px 0;
    }

    .breadcrumb {
      font-size: 10px;
      letter-spacing: 2px;
      color: var(--text-dim);
      margin-bottom: 4px;
    }

    .content-header h2 {
      font-size: 28px;
      font-weight: 800;
    }

    .action-group {
      display: flex;
      gap: 12px;
    }

    .viewport {
      flex: 1;
      padding: 32px;
      overflow-y: auto;
    }

    .placeholder-view {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .grid-demo {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
    }

    .stat-box {
      padding: 24px;
      text-align: center;
    }

    .stat-label { font-size: 12px; color: var(--text-muted); margin-bottom: 8px; }
    .stat-value { font-size: 24px; font-weight: 800; }

    .loader-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid rgba(255, 255, 255, 0.1);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class AppComponent {
  currentView = signal<ViewType>('dashboard');

  navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'layout', label: 'Layout Engine', icon: '📐' },
    { id: 'grid', label: 'Advanced Grid', icon: '▦' },
    { id: 'calendar', label: 'Event Calendar', icon: '📅' },
    { id: 'workflow', label: 'Workflow Designer', icon: '🔗' }
  ];

  getActiveNavItem() {
    return this.navItems.find(item => item.id === this.currentView());
  }
}
