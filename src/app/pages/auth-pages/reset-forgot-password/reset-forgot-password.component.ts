import { Component } from '@angular/core';
import { AuthPageLayoutComponent } from '../../../shared/layout/auth-page-layout/auth-page-layout.component';
import { ResetForgotPasswordComponentForm } from '../../../shared/components/auth/reset-forgot-password/reset-forgot-password.component';

@Component({
  selector: 'app-reset-forgot-password',
  imports: [AuthPageLayoutComponent, ResetForgotPasswordComponentForm],
  templateUrl: './reset-forgot-password.component.html',
  styleUrl: './reset-forgot-password.component.css'
})
export class ResetForgotPasswordComponent {

}
