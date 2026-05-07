import { Component, signal, HostListener, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Node {
  id: string;
  type: 'trigger' | 'action' | 'logic';
  label: string;
  x: number;
  y: number;
}

interface Connection {
  fromId: string;
  toId: string;
}

@Component({
  selector: 'app-workflow-designer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="workflow-container" #canvasContainer>
      <div class="canvas-controls glass-card">
        <button class="btn-primary" (click)="addNode('trigger')">+ Trigger</button>
        <button class="btn-primary" (click)="addNode('action')">+ Action</button>
        <button class="btn-primary" (click)="addNode('logic')">+ Logic</button>
      </div>

      <svg class="workflow-svg" (mousedown)="onCanvasMouseDown($event)">
        <!-- Connections -->
        <path 
          *ngFor="let conn of connections()" 
          [attr.d]="getConnectionPath(conn)"
          class="connection-line"
        />

        <!-- Active Drag Line -->
        <path 
          *ngIf="dragStartNode" 
          [attr.d]="getDragPath()" 
          class="connection-line dragging"
        />
      </svg>

      <!-- Nodes -->
      <div 
        *ngFor="let node of nodes()" 
        class="workflow-node glass-card"
        [class.active]="draggingNodeId === node.id"
        [style.left.px]="node.x"
        [style.top.px]="node.y"
        (mousedown)="startNodeDrag($event, node.id)"
      >
        <div class="node-header flex-between">
          <span class="type-tag" [ngClass]="node.type">{{ node.type }}</span>
          <button class="close-btn" (click)="deleteNode(node.id)">×</button>
        </div>
        <div class="node-body">
          <input [value]="node.label" (change)="updateLabel(node.id, $any($event.target).value)">
        </div>
        
        <!-- Ports -->
        <div class="port input" (mouseup)="finishConnection(node.id)"></div>
        <div class="port output" (mousedown)="startConnection($event, node.id)"></div>
      </div>
    </div>
  `,
  styles: [`
    .workflow-container {
      width: 100%;
      height: 100%;
      position: relative;
      overflow: hidden;
      background: 
        radial-gradient(circle at 2px 2px, rgba(255,255,255,0.05) 1px, transparent 0);
      background-size: 40px 40px;
    }

    .canvas-controls {
      position: absolute;
      top: 20px;
      left: 20px;
      z-index: 100;
      padding: 10px;
      display: flex;
      gap: 10px;
    }

    .workflow-svg {
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: all;
    }

    .connection-line {
      fill: none;
      stroke: var(--primary);
      stroke-width: 3;
      stroke-linecap: round;
      filter: drop-shadow(0 0 5px var(--primary-glow));
      transition: stroke 0.3s;
    }

    .connection-line.dragging {
      stroke: var(--secondary);
      stroke-dasharray: 8;
      animation: dash 1s linear infinite;
    }

    @keyframes dash {
      to { stroke-dashoffset: -16; }
    }

    .workflow-node {
      position: absolute;
      width: 220px;
      padding: 12px;
      cursor: grab;
      z-index: 10;
      user-select: none;
    }

    .workflow-node.active { cursor: grabbing; box-shadow: 0 0 30px var(--primary-glow); }

    .node-header { margin-bottom: 12px; }
    .type-tag {
      font-size: 9px;
      text-transform: uppercase;
      font-weight: 800;
      letter-spacing: 1px;
      padding: 2px 6px;
      border-radius: 4px;
    }

    .type-tag.trigger { background: rgba(16, 185, 129, 0.1); color: var(--success); }
    .type-tag.action { background: rgba(244, 63, 94, 0.1); color: var(--accent); }
    .type-tag.logic { background: rgba(6, 182, 212, 0.1); color: var(--secondary); }

    .node-body input {
      width: 100%;
      background: rgba(0,0,0,0.2);
      border: 1px solid var(--glass-border);
      color: white;
      font-size: 13px;
      padding: 6px 10px;
    }

    .close-btn {
      background: transparent;
      border: none;
      color: var(--text-dim);
      cursor: pointer;
      font-size: 16px;
    }

    /* Ports */
    .port {
      position: absolute;
      width: 12px;
      height: 12px;
      background: var(--bg-dark);
      border: 2px solid var(--primary);
      border-radius: 50%;
      z-index: 20;
      cursor: crosshair;
      transition: all 0.3s;
    }

    .port:hover { transform: scale(1.4); background: var(--primary); }

    .port.input { left: -7px; top: 50%; transform: translateY(-50%); }
    .port.output { right: -7px; top: 50%; transform: translateY(-50%); }

    .port.input:hover { border-color: var(--secondary); }
  `]
})
export class WorkflowDesignerComponent {
  @ViewChild('canvasContainer') container!: ElementRef;

  nodes = signal<Node[]>([
    { id: '1', type: 'trigger', label: 'On User Login', x: 50, y: 150 },
    { id: '2', type: 'logic', label: 'Validate Account', x: 350, y: 150 },
    { id: '3', type: 'action', label: 'Send Welcome Email', x: 650, y: 100 },
    { id: '4', type: 'action', label: 'Log Failure', x: 650, y: 200 }
  ]);

  connections = signal<Connection[]>([
    { fromId: '1', toId: '2' },
    { fromId: '2', toId: '3' },
    { fromId: '2', toId: '4' }
  ]);

  draggingNodeId: string | null = null;
  dragStartNode: string | null = null;
  mousePos = { x: 0, y: 0 };
  offset = { x: 0, y: 0 };

  addNode(type: 'trigger' | 'action' | 'logic') {
    const id = Math.random().toString(36).substr(2, 9);
    this.nodes.update(n => [...n, {
      id,
      type,
      label: `New ${type}`,
      x: 100,
      y: 100
    }]);
  }

  deleteNode(id: string) {
    this.nodes.update(n => n.filter(node => node.id !== id));
    this.connections.update(c => c.filter(conn => conn.fromId !== id && conn.toId !== id));
  }

  updateLabel(id: string, label: string) {
    this.nodes.update(n => n.map(node => node.id === id ? { ...node, label } : node));
  }

  startNodeDrag(event: MouseEvent, id: string) {
    if ((event.target as HTMLElement).classList.contains('port')) return;
    this.draggingNodeId = id;
    const node = this.nodes().find(n => n.id === id);
    if (node) {
      this.offset = {
        x: event.clientX - node.x,
        y: event.clientY - node.y
      };
    }
    event.stopPropagation();
  }

  startConnection(event: MouseEvent, id: string) {
    this.dragStartNode = id;
    event.stopPropagation();
    event.preventDefault();
  }

  finishConnection(id: string) {
    if (this.dragStartNode && this.dragStartNode !== id) {
      const exists = this.connections().some(c => c.fromId === this.dragStartNode && c.toId === id);
      if (!exists) {
        this.connections.update(c => [...c, { fromId: this.dragStartNode!, toId: id }]);
      }
    }
    this.dragStartNode = null;
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    const rect = this.container.nativeElement.getBoundingClientRect();
    this.mousePos = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    if (this.draggingNodeId) {
      this.nodes.update(nodes => nodes.map(n => 
        n.id === this.draggingNodeId ? {
          ...n,
          x: event.clientX - this.offset.x,
          y: event.clientY - this.offset.y
        } : n
      ));
    }
  }

  @HostListener('window:mouseup')
  onMouseUp() {
    this.draggingNodeId = null;
    this.dragStartNode = null;
  }

  onCanvasMouseDown(event: MouseEvent) {
    // Canvas panning could be added here
  }

  getConnectionPath(conn: Connection) {
    const from = this.nodes().find(n => n.id === conn.fromId);
    const to = this.nodes().find(n => n.id === conn.toId);
    if (!from || !to) return '';

    // Port offsets
    const x1 = from.x + 220; // output port
    const y1 = from.y + 12 + 13 + 24; // middle of node (roughly)
    const x2 = to.x; // input port
    const y2 = to.y + 12 + 13 + 24;

    const controlX = x1 + (x2 - x1) / 2;
    return `M ${x1} ${y1} C ${controlX} ${y1}, ${controlX} ${y2}, ${x2} ${y2}`;
  }

  getDragPath() {
    const from = this.nodes().find(n => n.id === this.dragStartNode);
    if (!from) return '';

    const x1 = from.x + 220;
    const y1 = from.y + 49;
    const x2 = this.mousePos.x;
    const y2 = this.mousePos.y;

    const controlX = x1 + (x2 - x1) / 2;
    return `M ${x1} ${y1} C ${controlX} ${y1}, ${controlX} ${y2}, ${x2} ${y2}`;
  }
}
