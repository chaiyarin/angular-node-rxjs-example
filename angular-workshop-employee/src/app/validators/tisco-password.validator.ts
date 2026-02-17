import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Custom validator: password must contain the word "TISCO"
 * Usage: Validators.compose([tiscoPasswordValidator()])
 */
export function tiscoPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: string = control.value ?? '';
    if (!value) {
      return null; // let required validator handle empty
    }
    const hasTisco = value.includes('TISCO');
    return hasTisco ? null : { tiscoPassword: { message: 'ใน password กรุณามีคำว่า TISCO' } };
  };
}
