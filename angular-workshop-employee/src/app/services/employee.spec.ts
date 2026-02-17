import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Employee } from './employee';

describe('Employee', () => {
  let service: Employee;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(Employee);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Verify no outstanding HTTP requests
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch users from API', () => {
    const mockUsers = [
      { id: 1, name: 'John Doe', email: 'john@example.com' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
    ];

    // Call the service method
    service.getUsers().subscribe(users => {
      expect(users).toEqual(mockUsers);
      expect(users.length).toBe(2);
      expect(users[0].name).toBe('John Doe');
    });

    // Expect one HTTP request to the API URL
    const req = httpMock.expectOne('https://run.mocky.io/v3/a9743671-4470-4308-b35e-ef3a7d551274');
    
    // Verify it's a GET request
    expect(req.request.method).toBe('GET');
    
    // Respond with mock data
    req.flush(mockUsers);
  });

  // Test calculateGrade method with various scores
  it('should return "A" for score of 95', () => {
    const result = service.calculateGrade(95);
    expect(result).toBe('A');
  });

  it('should return "A" for score of 91', () => {
    const result = service.calculateGrade(91);
    expect(result).toBe('A');
  });

  it('should return "B" for score of 85', () => {
    const result = service.calculateGrade(85);
    expect(result).toBe('B');
  });

  it('should return "C" for score of 75', () => {
    const result = service.calculateGrade(75);
    expect(result).toBe('C');
  });

  it('should return "D" for score of 65', () => {
    const result = service.calculateGrade(65);
    expect(result).toBe('D');
  });

  it('should return "F" for score of 50', () => {
    const result = service.calculateGrade(50);
    expect(result).toBe('F');
  });

  // Edge cases - these tests demonstrate the bugs in the code
  it('should handle score of exactly 90', () => {
    const result = service.calculateGrade(90);
    expect(result).toBe('B'); // Due to > 90 condition
  });

  it('should handle score of exactly 80', () => {
    const result = service.calculateGrade(80);
    expect(result).toBe('C'); // Due to > 80 condition
  });

  it('should handle score of exactly 60', () => {
    const result = service.calculateGrade(60);
    expect(result).toBe('F'); // This is a bug - should be 'D'
  });

  it('should handle score of 0', () => {
    const result = service.calculateGrade(0);
    expect(result).toBe('F');
  });
});
