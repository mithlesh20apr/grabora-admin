import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { LabelComponent } from '../../form/label/label.component';
import { CheckboxComponent } from '../../form/input/checkbox.component';
import { ButtonComponent } from '../../ui/button/button.component';
import { InputFieldComponent } from '../../form/input/input-field.component';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { emailValidator, usernameLowercaseValidator,passwordStrengthValidator ,getValidationMessage} from '../../../../core/validations/validator';
import { Store } from '@ngrx/store';
import { loginUser } from '../../../../state/auth/auth.actions';
import { selectAuthLoading, selectAuthSuccess, selectAuthError } from '../../../../state/auth/auth.selectors';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { SocialProvider } from '../../../../core/models/user.model';

@Component({
  selector: 'app-signin-form',
  standalone: true,
  imports: [
    CommonModule,
    LabelComponent,
    CheckboxComponent,
    ButtonComponent,
    InputFieldComponent,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
],
  templateUrl: './signin-form.component.html',
  styles: ``
})
export class SigninFormComponent {
  showPassword = false;
  isChecked = false;
  private router = inject(Router);
  private store: Store = inject(Store);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();
  loading = false;
  socialLoading: SocialProvider | null = null;
  loginForm!: FormGroup;
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  constructor() { 
    // Subscribe to loading state from store
    this.store.select(selectAuthLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.loading = loading ?? false;
      });

    this.store.select(selectAuthSuccess)
      .pipe(takeUntil(this.destroy$))
      .subscribe(success => {
        if (success) {
          // Reset form after successful login
          setTimeout(() => {
            this.loginForm.reset();
          }, 500);
        }
      });
    
    // Subscribe to error state to clear socialLoading when API returns an error
    this.store.select(selectAuthError)
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        if (error) {
          this.socialLoading = null;
        }
      });
  }
  ngOnInit() {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, emailValidator()]),
      password: new FormControl('', [Validators.required])
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSignIn() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.store.dispatch(loginUser({ credentials: this.loginForm.value }));
  }

  // Social login methods
  loginWithGoogle(): void {
    this.socialLoading = 'google';
    this.authService.initiateSocialLogin('google');
  }

  loginWithTwitter(): void {
    this.socialLoading = 'twitter';
    this.authService.initiateSocialLogin('twitter');
  }

  loginWithFacebook(): void {
    this.socialLoading = 'facebook';
    this.authService.initiateSocialLogin('facebook');
  }
}
