import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { EmployeeDashboard } from './employee-dashboard';
import { Employee } from '../../services/employee';

describe('EmployeeDashboard', () => {
  let component: EmployeeDashboard;
  let fixture: ComponentFixture<EmployeeDashboard>;
  let mockEmployeeService: jasmine.SpyObj<Employee>;

  beforeEach(async () => {
    // Create a spy object with the methods we want to mock
    mockEmployeeService = jasmine.createSpyObj('Employee', ['getUsers']);

    await TestBed.configureTestingModule({
      imports: [EmployeeDashboard],
      providers: [
        { provide: Employee, useValue: mockEmployeeService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeDashboard);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty employees array', () => {
    expect(component.employees).toEqual([]);
  });

  it('should initialize with loading set to true', () => {
    expect(component.loading).toBe(true);
  });

  it('should load employees and set loading to false', () => {
    // Arrange: Setup mock data
    const mockEmployees = [
      { id: 1, name: 'John Doe', position: 'Developer' },
      { id: 2, name: 'Jane Smith', position: 'Designer' }
    ];
    
    // Mock the service method to return our fake data
    mockEmployeeService.getUsers.and.returnValue(of(mockEmployees));

    // Act: Call the method we're testing
    component.loadEmployees();

    // Assert: Verify the results
    expect(mockEmployeeService.getUsers).toHaveBeenCalled();
    expect(component.employees).toEqual(mockEmployees);
    expect(component.employees.length).toBe(2);
    expect(component.loading).toBe(false);
  });

  it('should handle error when loading employees fails', () => {
    // Arrange: Setup mock error
    const errorResponse = { status: 500, statusText: 'Internal Server Error' };
    mockEmployeeService.getUsers.and.returnValue(throwError(() => errorResponse));

    // Spy on console.error to verify error handling
    spyOn(console, 'error');

    // Act: Call the method
    component.loadEmployees();

    // Assert: Verify error handling
    expect(mockEmployeeService.getUsers).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalled();
    expect(component.loading).toBe(false);
  });

  it('should call loadEmployees on ngOnInit', () => {
    // Arrange: Spy on loadEmployees method
    spyOn(component, 'loadEmployees');
    mockEmployeeService.getUsers.and.returnValue(of([]));

    // Act: Trigger ngOnInit
    component.ngOnInit();

    // Assert: Verify loadEmployees was called
    expect(component.loadEmployees).toHaveBeenCalled();
  });
});
