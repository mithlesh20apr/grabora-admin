import { Component } from '@angular/core';
import { AuthPageLayoutComponent } from "../../../shared/layout/auth-page-layout/auth-page-layout.component";
import { VerifyEmailFormComponent } from '../../../shared/components/auth/verify-email/verify-email.component';

@Component({
  selector: 'app-verify-email',
  imports: [AuthPageLayoutComponent, VerifyEmailFormComponent],
  templateUrl: './verify-email.component.html',
  styleUrl: './verify-email.component.css'
})
export class VerifyEmailComponent {

}
