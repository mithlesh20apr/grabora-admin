import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { resetForgotPassword } from '../../../../state/auth/auth.actions';
import { Store } from '@ngrx/store';
import { inject } from '@angular/core';
import { InputFieldComponent } from "../../form/input/input-field.component";
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { matchPasswords,passwordStrengthValidator } from '../../../../core/validations/validator';
import { Subject, takeUntil } from 'rxjs';
@Component({
  selector: 'app-reset-forgot-password-form',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, InputFieldComponent],
  templateUrl: './reset-forgot-password.component.html',
  styleUrl: './reset-forgot-password.component.css'
})
export class ResetForgotPasswordComponentForm {
  private store: Store = inject(Store);
  showPassword = false;
  private route: ActivatedRoute = inject(ActivatedRoute);
  private router: Router = inject(Router);
  resetForgotPasswordForm!: FormGroup;
  token: string = '';
  loading = false;
  private destroy$ = new Subject<void>();
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  constructor() { 
     this.store.select((state: any) => state.auth?.success)
          .pipe(takeUntil(this.destroy$))
          .subscribe(success => {
            if (success) {
              this.loading = false;
              // Reset form after successful signup
              setTimeout(() => {
                this.resetForgotPasswordForm.reset();
                // Redirect to signin/login page after successful signup
                this.router.navigate(['/signin']);
              }, 500);
            }
          });
        // Subscribe to error state to clear loading when API returns an error
        this.store.select((state: any) => state.auth?.error)
          .pipe(takeUntil(this.destroy$))
          .subscribe(error => {
            if (error) {
              this.loading = false;
            }
          });
  }

  ngOnInit() {
    this.resetForgotPasswordForm = new FormGroup({
      newPassword: new FormControl('', [Validators.required, passwordStrengthValidator()]),
      confirmPassword: new FormControl('', [Validators.required])
    }, { validators: matchPasswords('newPassword', 'confirmPassword') });

    // Extract token from query params
    this.route.queryParamMap.subscribe(params => {
      this.token = params.get('token') || '';
    });
  }
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
  onSubmit() {
    if (this.resetForgotPasswordForm.invalid) {
      this.resetForgotPasswordForm.markAllAsTouched();
      return;
    }
    this.store.dispatch(resetForgotPassword({
      token: this.token,
      newPassword: this.resetForgotPasswordForm.value.newPassword
    }));
  }
}
