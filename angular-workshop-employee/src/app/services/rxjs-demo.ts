import { Injectable } from '@angular/core';
import { Observable, of, delay, tap } from 'rxjs';

// ==========================================
// Fake API Service for RxJS Demo
// Simulates real HTTP calls with delays
// ==========================================

export interface User {
  id: number;
  name: string;
}

export interface Post {
  id: number;
  userId: number;
  title: string;
}

export interface LogEntry {
  time: number;
  message: string;
  type: 'start' | 'complete' | 'info';
}

@Injectable({
  providedIn: 'root',
})
export class RxjsDemoService {
  private users: User[] = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
    { id: 3, name: 'Charlie' },
    { id: 4, name: 'Diana' },
  ];

  private posts: Post[] = [
    { id: 1, userId: 1, title: 'Alice - Introduction to Angular' },
    { id: 2, userId: 1, title: 'Alice - RxJS Best Practices' },
    { id: 3, userId: 2, title: 'Bob - Understanding Observables' },
    { id: 4, userId: 2, title: 'Bob - State Management Tips' },
    { id: 5, userId: 3, title: 'Charlie - CSS Grid Mastery' },
    { id: 6, userId: 3, title: 'Charlie - TypeScript Generics' },
    { id: 7, userId: 4, title: 'Diana - Node.js Performance' },
    { id: 8, userId: 4, title: 'Diana - Docker for Devs' },
  ];

  /**
   * Simulate fetching all users (fast response)
   */
  getUsers(): Observable<User[]> {
    return of(this.users).pipe(delay(500));
  }

  /**
   * Simulate fetching posts for a single user (slow response, 1-2s)
   * Each user has a different delay to visualize concurrency
   */
  getPostsByUserId(userId: number): Observable<Post[]> {
    const delayMs = userId * 800; // User 1 = 800ms, User 2 = 1600ms, etc.
    const userPosts = this.posts.filter((p) => p.userId === userId);
    return of(userPosts).pipe(delay(delayMs));
  }

  /**
   * Simulate submitting an order (takes 2 seconds to process)
   * Used for exhaustMap demo — prevent duplicate submissions
   */
  private orderCounter = 0;
  submitOrder(): Observable<{ orderId: number; status: string }> {
    this.orderCounter++;
    const orderId = this.orderCounter;
    return of({ orderId, status: 'confirmed' }).pipe(delay(2000));
  }

  resetOrderCounter(): void {
    this.orderCounter = 0;
  }
}
