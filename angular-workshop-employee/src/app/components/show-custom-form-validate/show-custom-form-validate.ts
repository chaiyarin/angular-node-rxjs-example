import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { tiscoPasswordValidator } from '../../validators/tisco-password.validator';

@Component({
  selector: 'app-show-custom-form-validate',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './show-custom-form-validate.html',
  styleUrl: './show-custom-form-validate.css'
})
export class ShowCustomFormValidate implements OnInit {
  loginForm!: FormGroup;

  ngOnInit(): void {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, tiscoPasswordValidator()])
    });
  }

  /** Convenience getters for template access */
  get email(): FormControl {
    return this.loginForm.get('email') as FormControl;
  }

  get password(): FormControl {
    return this.loginForm.get('password') as FormControl;
  }

  onSubmit(): void {
    // Mark all controls as touched so errors are shown on submit
    this.loginForm.markAllAsTouched();
    console.log('Form control object:', this.loginForm);

    if (this.loginForm.valid) {
      console.log('Form submitted:', this.loginForm.value);
      alert('Form submitted successfully!');
    }
  }
}
