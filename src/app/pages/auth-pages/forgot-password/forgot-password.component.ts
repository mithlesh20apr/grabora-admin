import { Component } from '@angular/core';
import { AuthPageLayoutComponent } from '../../../shared/layout/auth-page-layout/auth-page-layout.component';
import { ForgotPasswordFormComponent } from '../../../shared/components/auth/forgot-password/forgot-password.component';

@Component({
  selector: 'app-forgot-password',
  imports: [AuthPageLayoutComponent, ForgotPasswordFormComponent],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {

}
