import { Component, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

interface FloatingWindow {
  id: number;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
}

@Component({
  selector: 'app-layout-manager',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="layout-container">
      <!-- Toolbar -->
      <div class="toolbar glass-card flex-between">
        <div class="mode-switcher">
          <button (click)="layoutMode.set('flex')" [class.active]="layoutMode() === 'flex'">Flex Engine</button>
          <button (click)="layoutMode.set('grid')" [class.active]="layoutMode() === 'grid'">Grid Engine</button>
          <button (click)="layoutMode.set('float')" [class.active]="layoutMode() === 'float'">Float Engine</button>
        </div>
        <div class="actions">
          <button class="btn-primary" (click)="addWindow()" *ngIf="layoutMode() === 'float'">+ New Window</button>
        </div>
      </div>

      <!-- Display Area -->
      <div class="display-area" [ngClass]="layoutMode()">
        
        <!-- Flex/Grid Mode -->
        <ng-container *ngIf="layoutMode() !== 'float'">
          <div *ngFor="let item of items" class="content-box glass-card animate-fade-in" [style.grid-area]="item.gridArea">
            <div class="box-header">{{ item.title }}</div>
            <div class="box-body">
              <div class="skeleton-line" *ngFor="let l of [1,2,3]"></div>
            </div>
          </div>
        </ng-container>

        <!-- Float Mode -->
        <ng-container *ngIf="layoutMode() === 'float'">
          <div 
            *ngFor="let win of windows()" 
            class="float-window glass-card"
            [style.left.px]="win.x"
            [style.top.px]="win.y"
            [style.width.px]="win.width"
            [style.height.px]="win.height"
            [style.z-index]="win.zIndex"
            (mousedown)="bringToFront(win.id)"
          >
            <div class="window-header flex-between" (mousedown)="startDrag($event, win.id)">
              <span>{{ win.title }}</span>
              <div class="window-controls">
                <button (click)="closeWindow(win.id)">×</button>
              </div>
            </div>
            <div class="window-content">
              <p>Draggable Floating Window Content</p>
              <div class="data-row flex-between" *ngFor="let i of [1,2]">
                <span>Param {{i}}</span>
                <span class="value">{{i * 100}}ms</span>
              </div>
            </div>
            <div class="resizer" (mousedown)="startResize($event, win.id)"></div>
          </div>
        </ng-container>

      </div>
    </div>
  `,
  styles: [`
    .layout-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
      height: 100%;
    }

    .toolbar {
      padding: 12px 20px;
    }

    .mode-switcher {
      display: flex;
      gap: 8px;
      background: rgba(0, 0, 0, 0.2);
      padding: 4px;
      border-radius: 10px;
    }

    .mode-switcher button {
      background: transparent;
      border: none;
      color: var(--text-muted);
      padding: 8px 16px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
    }

    .mode-switcher button.active {
      background: var(--primary);
      color: white;
      box-shadow: 0 4px 12px var(--primary-glow);
    }

    .display-area {
      flex: 1;
      position: relative;
      overflow: hidden;
      min-height: 500px;
    }

    /* Flex Mode */
    .display-area.flex {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      align-content: flex-start;
    }

    .flex .content-box {
      flex: 1 1 300px;
      min-height: 200px;
    }

    /* Grid Mode */
    .display-area.grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      grid-template-rows: repeat(3, 1fr);
      gap: 20px;
    }

    .grid .content-box:nth-child(1) { grid-column: span 2; grid-row: span 2; }
    .grid .content-box:nth-child(2) { grid-column: span 2; }

    .content-box {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .box-header {
      font-weight: 700;
      font-size: 14px;
      color: var(--secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .skeleton-line {
      height: 12px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 6px;
      margin-bottom: 12px;
      width: 100%;
    }

    /* Float Mode */
    .float-window {
      position: absolute;
      display: flex;
      flex-direction: column;
      min-width: 200px;
      min-height: 150px;
      padding: 0;
    }

    .window-header {
      padding: 12px 16px;
      background: rgba(255, 255, 255, 0.03);
      cursor: move;
      border-bottom: 1px solid var(--glass-border);
      font-weight: 600;
      font-size: 13px;
    }

    .window-content {
      padding: 16px;
      flex: 1;
      font-size: 13px;
      color: var(--text-muted);
    }

    .data-row {
      margin-top: 12px;
      padding: 8px;
      background: rgba(255, 255, 255, 0.02);
      border-radius: 6px;
    }

    .value { color: var(--success); font-family: 'JetBrains Mono', monospace; }

    .resizer {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 15px;
      height: 15px;
      cursor: nwse-resize;
      background: linear-gradient(135deg, transparent 50%, var(--primary) 50%);
      border-radius: 0 0 16px 0;
    }

    .window-controls button {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 18px;
      cursor: pointer;
    }

    .window-controls button:hover { color: var(--accent); }
  `]
})
export class LayoutManagerComponent {
  layoutMode = signal<'flex' | 'grid' | 'float'>('flex');
  
  items = [
    { title: 'System Analytics', gridArea: '' },
    { title: 'Network Traffic', gridArea: '' },
    { title: 'Security Logs', gridArea: '' },
    { title: 'User Sessions', gridArea: '' },
    { title: 'Database Health', gridArea: '' },
    { title: 'Cloud Instances', gridArea: '' }
  ];

  windows = signal<FloatingWindow[]>([
    { id: 1, title: 'Process Monitor', x: 50, y: 50, width: 300, height: 200, zIndex: 10 },
    { id: 2, title: 'Terminal Output', x: 400, y: 100, width: 400, height: 250, zIndex: 11 }
  ]);

  private draggingId: number | null = null;
  private resizingId: number | null = null;
  private offset = { x: 0, y: 0 };
  private maxZ = 20;

  addWindow() {
    const id = Date.now();
    this.windows.update(wins => [...wins, {
      id,
      title: `Subsystem ${wins.length + 1}`,
      x: 100 + (wins.length * 30),
      y: 100 + (wins.length * 30),
      width: 300,
      height: 200,
      zIndex: ++this.maxZ
    }]);
  }

  closeWindow(id: number) {
    this.windows.update(wins => wins.filter(w => w.id !== id));
  }

  bringToFront(id: number) {
    this.windows.update(wins => wins.map(w => 
      w.id === id ? { ...w, zIndex: ++this.maxZ } : w
    ));
  }

  startDrag(event: MouseEvent, id: number) {
    this.draggingId = id;
    const win = this.windows().find(w => w.id === id);
    if (win) {
      this.offset = {
        x: event.clientX - win.x,
        y: event.clientY - win.y
      };
    }
    event.stopPropagation();
  }

  startResize(event: MouseEvent, id: number) {
    this.resizingId = id;
    event.stopPropagation();
    event.preventDefault();
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (this.draggingId !== null) {
      this.windows.update(wins => wins.map(w => 
        w.id === this.draggingId ? {
          ...w,
          x: event.clientX - this.offset.x,
          y: event.clientY - this.offset.y
        } : w
      ));
    } else if (this.resizingId !== null) {
      const win = this.windows().find(w => w.id === this.resizingId);
      if (win) {
        this.windows.update(wins => wins.map(w => 
          w.id === this.resizingId ? {
            ...w,
            width: Math.max(200, event.clientX - win.x),
            height: Math.max(150, event.clientY - win.y)
          } : w
        ));
      }
    }
  }

  @HostListener('window:mouseup')
  onMouseUp() {
    this.draggingId = null;
    this.resizingId = null;
  }
}
