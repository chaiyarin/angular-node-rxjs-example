import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Employee {
  private http = inject(HttpClient);
  private apiUrl = 'https://run.mocky.io/v3/a9743671-4470-4308-b35e-ef3a7d551274';
  getUsers(): Observable<any[]> {
    return this.http.get<any>(this.apiUrl);
  }

  // Bad code for unit testing demo
  calculateGrade(score: number): string {
    // Bug 1: No validation for negative numbers
    // Bug 2: No validation for scores > 100
    // Bug 3: Off-by-one error in conditions
    // Bug 4: Missing edge case for exactly 60
    
    if (score > 90) {
      return 'A';
    } else if (score > 80) {
      return 'B';
    } else if (score > 70) {
      return 'C';
    } else if (score > 60) {
      return 'D';
    } else {
      return 'F';
    }
    // Bug 5: Score of exactly 60 returns 'F' instead of 'D'
  }
}
