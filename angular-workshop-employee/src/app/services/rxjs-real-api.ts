import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// =====================================================
// Interfaces matching the Node.js API responses
// =====================================================
export interface User {
  id: number;
  name: string;
}

export interface Post {
  id: number;
  userId: number;
  title: string;
}

export interface Order {
  orderId: number;
  status: string;
}

export interface LogEntry {
  time: number;
  message: string;
  type: 'start' | 'complete' | 'cancel' | 'info';
}

// =====================================================
// Service — calls real Express API (http://localhost:3000)
// =====================================================
@Injectable({ providedIn: 'root' })
export class RxjsRealApiService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/api';

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/users`);
  }

  getPostsByUserId(userId: number): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.baseUrl}/users/${userId}/posts`);
  }

  submitOrder(): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/orders`, {});
  }

  resetOrderCounter(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/orders/reset`, {});
  }

  search(query: string): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.baseUrl}/search`, { params: { q: query } });
  }
}
