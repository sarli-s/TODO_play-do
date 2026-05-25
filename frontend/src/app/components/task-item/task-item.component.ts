import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/models';

const COLORS = [
  'radial-gradient(circle at 35% 35%, #ff9a9e, #e84393bb)',
  'radial-gradient(circle at 35% 35%, #a1c4fd, #4a90e2bb)',
  'radial-gradient(circle at 35% 35%, #a8edea, #2ec4b6bb)',
  'radial-gradient(circle at 35% 35%, #ffecd2, #f7971ebb)',
  'radial-gradient(circle at 35% 35%, #d4fc79, #96e6a1bb)',
  'radial-gradient(circle at 35% 35%, #e0c3fc, #9b59b6bb)',
];

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-item.component.html',
  styleUrl: './task-item.component.scss'
})
export class TaskItemComponent implements OnInit, OnDestroy {
  @Input() task!: Task;
  @Output() complete = new EventEmitter<number>();

  style: Record<string, string> = {};
  bursting = false;

  private x = 0;
  private y = 0;
  private vx = 0;
  private vy = 0;
  private raf = 0;
  private el!: HTMLElement;

  constructor(private ref: ElementRef) {}

  ngOnInit() {
    this.el = this.ref.nativeElement.querySelector('.bubble');
    const size = 120;
    const arenaHeight = window.innerHeight - 120; // subtract HUD height
    this.x = 5 + Math.random() * (window.innerWidth - size - 10);
    this.y = Math.random() * (arenaHeight - size - 10);
    const speed = 0.4 + Math.random() * 0.6;
    const angle = Math.random() * 2 * Math.PI;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.style = {
      background: COLORS[Math.floor(Math.random() * COLORS.length)],
      left: this.x + 'px',
      top: this.y + 'px',
    };

    this.raf = requestAnimationFrame(() => this.move());
  }

  private move() {
    if (this.bursting) return;
    const size = 120;
    const arenaHeight = window.innerHeight - 120;
    this.x += this.vx;
    this.y += this.vy;
    if (this.x <= 0 || this.x >= window.innerWidth - size) this.vx *= -1;
    if (this.y <= 0 || this.y >= arenaHeight - size) this.vy *= -1;
    this.x = Math.max(0, Math.min(this.x, window.innerWidth - size));
    this.y = Math.max(0, Math.min(this.y, arenaHeight - size));
    if (this.el) {
      this.el.style.left = this.x + 'px';
      this.el.style.top = this.y + 'px';
    }
    this.raf = requestAnimationFrame(() => this.move());
  }

  ngOnDestroy() { cancelAnimationFrame(this.raf); }

  onClick() {
    if (this.bursting) return;
    this.bursting = true;
    this.playPop();
    setTimeout(() => this.complete.emit(this.task.id), 400);
  }

  private playPop() {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.25);
  }
}
