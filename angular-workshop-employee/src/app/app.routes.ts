import { Routes } from '@angular/router';
import { EmployeeDashboard } from './components/employee-dashboard/employee-dashboard';
import { ShowCustomFormValidate } from './components/show-custom-form-validate/show-custom-form-validate';
import { RxjsMergemapDemo } from './components/rxjs-mergemap-demo/rxjs-mergemap-demo';
import { RxjsRealApiDemo } from './components/rxjs-real-api-demo/rxjs-real-api-demo';

export const routes: Routes = [
  { path: 'employee-dashboard', component: EmployeeDashboard },
  { path: 'show-custom-form-validate', component: ShowCustomFormValidate },
  { path: 'rxjs-mergemap-demo', component: RxjsMergemapDemo },
  { path: 'rxjs-real-api-demo', component: RxjsRealApiDemo }
];
