import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

interface CalendarEvent {
  id: number;
  title: string;
  date: Date;
  type: 'meeting' | 'deploy' | 'review';
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="calendar-container">
      <div class="calendar-header flex-between">
        <div class="month-nav flex-center">
          <button class="btn-icon" (click)="changeMonth(-1)">‹</button>
          <h3>{{ monthNames[viewDate().getMonth()] }} {{ viewDate().getFullYear() }}</h3>
          <button class="btn-icon" (click)="changeMonth(1)">›</button>
        </div>
        <div class="view-options">
          <button class="btn-secondary">Today</button>
        </div>
      </div>

      <div class="calendar-grid glass-card">
        <div class="weekday-header" *ngFor="let day of weekDays">{{ day }}</div>
        
        <div 
          *ngFor="let day of calendarDays()" 
          class="day-cell"
          [class.other-month]="day.getMonth() !== viewDate().getMonth()"
          [class.today]="isToday(day)"
        >
          <span class="day-number">{{ day.getDate() }}</span>
          
          <div class="event-list">
            <div 
              *ngFor="let event of getEventsForDay(day)" 
              class="event-pill"
              [ngClass]="event.type"
              draggable="true"
              (dragstart)="onDragStart($event, event.id)"
            >
              {{ event.title }}
            </div>
          </div>

          <div class="day-overlay" (dragover)="$event.preventDefault()" (drop)="onDrop($event, day)"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .calendar-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
      height: 100%;
    }

    .month-nav { gap: 16px; }
    .month-nav h3 { font-size: 20px; min-width: 180px; text-align: center; }

    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      grid-template-rows: 40px repeat(6, 1fr);
      flex: 1;
      overflow: hidden;
      border-radius: 20px;
    }

    .weekday-header {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 1px;
      background: rgba(255, 255, 255, 0.02);
      border-bottom: 1px solid var(--glass-border);
    }

    .day-cell {
      border-right: 1px solid var(--glass-border);
      border-bottom: 1px solid var(--glass-border);
      padding: 10px;
      position: relative;
      min-height: 100px;
      transition: background 0.3s;
    }

    .day-cell:nth-child(7n) { border-right: none; }
    .day-cell:hover { background: rgba(255, 255, 255, 0.02); }

    .day-cell.other-month { opacity: 0.3; }
    .day-cell.today { background: rgba(139, 92, 246, 0.05); }
    .day-cell.today .day-number { 
      background: var(--primary); 
      color: white;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      box-shadow: 0 0 10px var(--primary-glow);
    }

    .day-number {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-muted);
    }

    .event-list {
      margin-top: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .event-pill {
      padding: 4px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: grab;
      border-left: 3px solid transparent;
    }

    .event-pill:active { cursor: grabbing; }

    .event-pill.meeting { background: rgba(6, 182, 212, 0.1); color: var(--secondary); border-left-color: var(--secondary); }
    .event-pill.deploy { background: rgba(244, 63, 94, 0.1); color: var(--accent); border-left-color: var(--accent); }
    .event-pill.review { background: rgba(139, 92, 246, 0.1); color: var(--primary); border-left-color: var(--primary); }

    .day-overlay {
      position: absolute;
      inset: 0;
      z-index: 1;
    }
  `]
})
export class CalendarComponent {
  viewDate = signal(new Date());
  weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  events = signal<CalendarEvent[]>([
    { id: 1, title: 'Sprint Planning', date: new Date(new Date().setDate(10)), type: 'meeting' },
    { id: 2, title: 'System Migration', date: new Date(new Date().setDate(15)), type: 'deploy' },
    { id: 3, title: 'UI Review', date: new Date(new Date().setDate(15)), type: 'review' },
    { id: 4, title: 'Security Audit', date: new Date(new Date().setDate(22)), type: 'meeting' }
  ]);

  calendarDays = computed(() => {
    const date = this.viewDate();
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    
    const days: Date[] = [];
    const startPadding = start.getDay();
    
    // Previous month padding
    for (let i = startPadding; i > 0; i--) {
      days.push(new Date(date.getFullYear(), date.getMonth(), 1 - i));
    }
    
    // Current month days
    for (let i = 1; i <= end.getDate(); i++) {
      days.push(new Date(date.getFullYear(), date.getMonth(), i));
    }
    
    // Next month padding
    const endPadding = 42 - days.length;
    for (let i = 1; i <= endPadding; i++) {
      days.push(new Date(date.getFullYear(), date.getMonth() + 1, i));
    }
    
    return days;
  });

  changeMonth(delta: number) {
    const d = this.viewDate();
    this.viewDate.set(new Date(d.getFullYear(), d.getMonth() + delta, 1));
  }

  isToday(date: Date) {
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  }

  getEventsForDay(date: Date) {
    return this.events().filter(e => 
      e.date.getDate() === date.getDate() &&
      e.date.getMonth() === date.getMonth() &&
      e.date.getFullYear() === date.getFullYear()
    );
  }

  onDragStart(event: DragEvent, eventId: number) {
    event.dataTransfer?.setData('eventId', eventId.toString());
  }

  onDrop(event: DragEvent, date: Date) {
    event.preventDefault();
    const eventId = Number(event.dataTransfer?.getData('eventId'));
    this.events.update(evs => evs.map(e => 
      e.id === eventId ? { ...e, date: new Date(date) } : e
    ));
  }
}
