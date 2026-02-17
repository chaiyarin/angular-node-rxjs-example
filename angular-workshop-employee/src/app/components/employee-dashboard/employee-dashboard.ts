import { Component, OnInit } from '@angular/core';
import { Employee } from '../../services/employee';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  providers: [CommonModule, RouterModule],
  imports: [],
  templateUrl: './employee-dashboard.html',
  styleUrl: './employee-dashboard.css'
})
export class EmployeeDashboard implements OnInit {
  employees: any[] = [];
  loading: boolean = true;

  constructor(private employeeService: Employee) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.employeeService.getUsers().subscribe({
      next: (data) => {
        this.employees = data;
        console.log('Employees loaded:', this.employees);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error fetching employees:', error);
        this.loading = false;
      }
    });
  }

}
