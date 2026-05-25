import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { Task, User } from '../../models/models';
import { TaskItemComponent } from '../task-item/task-item.component';
import { UserStatsComponent } from '../user-stats/user-stats.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskItemComponent, UserStatsComponent],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss'
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  user: User | null = null;
  newTaskTitle = '';
  xpPopup: { x: string; y: string; amount: number; bonus?: boolean } | null = null;
  historyOpen = false;
  readonly userId = 1;
  private sessionCompleted = 0;

  get activeTasks() { return this.tasks.filter(t => !t.completed); }
  get completedTasks() { return this.tasks.filter(t => t.completed).reverse(); }
  get lastCompleted() { return this.completedTasks[0] ?? null; }

  constructor(private taskService: TaskService) {}

  ngOnInit() {
    this.taskService.getUser(this.userId).subscribe({
      next: (u) => { this.user = u; this.loadTasks(); },
      error: () => this.taskService.createUser('Player1').subscribe(u => {
        this.user = u;
        this.loadTasks();
      })
    });
  }

  loadTasks() {
    this.taskService.getTasks(this.userId).subscribe(t => this.tasks = t);
  }

  addTask() {
    if (!this.newTaskTitle.trim()) return;
    this.taskService.createTask(this.newTaskTitle, this.userId).subscribe(t => {
      this.tasks.push(t);
      this.newTaskTitle = '';
    });
  }

  completeTask(id: number) {
    this.taskService.completeTask(id).subscribe(res => {
      const task = this.tasks.find(t => t.id === id);
      this.tasks = this.tasks.map(t => t.id === id ? { ...t, completed: true } : t);
      if (this.user) this.user = { ...this.user, xp: res.xp, level: res.level, streak: res.streak };
      this.sessionCompleted++;
      const isBonus = this.sessionCompleted % 3 === 0;
      if (isBonus && this.user) this.user = { ...this.user, xp: this.user.xp + 5 };
      this.showXpPopup(task?.xp_reward ?? 10, isBonus);
    });
  }

  undoLast() {
    if (!this.lastCompleted) return;
    this.restoreTask(this.lastCompleted.id);
  }

  restoreTask(id: number) {
    this.taskService.restoreTask(id).subscribe(res => {
      this.tasks = this.tasks.map(t => t.id === id ? { ...t, completed: false } : t);
      if (this.user) this.user = { ...this.user, xp: res.xp, level: res.level, streak: res.streak };
    });
  }

  showXpPopup(amount: number, bonus = false) {
    this.xpPopup = {
      x: `${20 + Math.random() * 60}%`,
      y: `${20 + Math.random() * 40}%`,
      amount: bonus ? amount + 5 : amount,
      bonus
    };
    setTimeout(() => this.xpPopup = null, 1200);
  }

  deleteTask(id: number) {
    this.taskService.deleteTask(id).subscribe(() => {
      this.tasks = this.tasks.filter(t => t.id !== id);
    });
  }
}
