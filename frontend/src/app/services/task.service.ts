import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task, User } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getTasks(userId: number): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.api}/tasks/?owner_id=${userId}`);
  }

  createTask(title: string, userId: number): Observable<Task> {
    return this.http.post<Task>(`${this.api}/tasks/`, { title, owner_id: userId });
  }

  completeTask(taskId: number): Observable<any> {
    return this.http.patch(`${this.api}/tasks/${taskId}/complete`, {});
  }

  restoreTask(taskId: number): Observable<any> {
    return this.http.patch(`${this.api}/tasks/${taskId}/restore`, {});
  }

  deleteTask(taskId: number): Observable<any> {
    return this.http.delete(`${this.api}/tasks/${taskId}`);
  }

  getUser(userId: number): Observable<User> {
    return this.http.get<User>(`${this.api}/users/${userId}`);
  }

  createUser(username: string): Observable<User> {
    return this.http.post<User>(`${this.api}/users/`, { username });
  }
}
