import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { LabelComponent } from '../../form/label/label.component';
import { CheckboxComponent } from '../../form/input/checkbox.component';
import { InputFieldComponent } from '../../form/input/input-field.component';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { SelectComponent } from "../../form/select/select.component";
import { addUser } from '../../../../state/auth/auth.actions';
import { selectAuthLoading, selectAuthSuccess, selectAuthError } from '../../../../state/auth/auth.selectors';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { emailValidator, usernameLowercaseValidator,passwordStrengthValidator ,getValidationMessage} from '../../../../core/validations/validator';
import { AuthService } from '../../../../core/services/auth.service';
import { SocialProvider } from '../../../../core/models/user.model';

@Component({
  selector: 'app-signup-form',
  standalone: true,
  imports: [
    CommonModule,
    LabelComponent,
    CheckboxComponent,
    InputFieldComponent,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    SelectComponent
],
  templateUrl: './signup-form.component.html',
  styles: ``
})
export class SignupFormComponent implements OnInit, OnDestroy {
  showPassword = false;
  isChecked = false;
  registerForm!: FormGroup;
  loading = false;
  socialLoading: SocialProvider | null = null;
  private destroy$ = new Subject<void>();
  private authService = inject(AuthService);
  roleOptions = [
    { value: 'user', label: 'User' },
    { value: 'admin', label: 'Admin' },
    { value: 'superadmin', label: 'Superadmin' }
  ];

  // expose validator helper for template usage
  public getValidationMessage = getValidationMessage;


  ngOnInit() {
    this.registerForm = new FormGroup({
      username: new FormControl('', [Validators.required, usernameLowercaseValidator()]),
      firstName: new FormControl('', Validators.required),
      lastName: new FormControl('', Validators.required),
      role: new FormControl('', Validators.required),
      email: new FormControl('', [Validators.required, emailValidator()]),
      password: new FormControl('', [Validators.required, passwordStrengthValidator()])
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
  constructor(private store: Store, private router: Router) {
    // Subscribe to loading state from store
    this.store.select(selectAuthLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.loading = loading ?? false;
      });

    // Subscribe to success state to reset form after successful signup
    this.store.select(selectAuthSuccess)
      .pipe(takeUntil(this.destroy$))
      .subscribe(success => {
        if (success) {
          // Reset form after successful signup
          setTimeout(() => {
            this.registerForm.reset();
            // Redirect to signin/login page after successful signup
            this.router.navigate(['/signin']);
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

  onSignUp() {
    if (this.registerForm.valid) {
      const user = this.registerForm.value;
      this.store.dispatch(addUser({ user }));
    } else {
      this.registerForm.markAllAsTouched();
    }
  }

  // Social login methods
  signUpWithGoogle(): void {
    this.socialLoading = 'google';
    this.authService.initiateSocialLogin('google');
  }

  signUpWithTwitter(): void {
    this.socialLoading = 'twitter';
    this.authService.initiateSocialLogin('twitter');
  }

  signUpWithFacebook(): void {
    this.socialLoading = 'facebook';
    this.authService.initiateSocialLogin('facebook');
  }
}
