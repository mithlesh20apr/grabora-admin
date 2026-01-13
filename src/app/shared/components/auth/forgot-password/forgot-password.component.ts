import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { forgotPassword } from '../../../../state/auth/auth.actions';
import { selectAuthLoading, selectAuthSuccess, selectAuthError } from '../../../../state/auth/auth.selectors';
import { Store } from '@ngrx/store';
import { inject } from '@angular/core';
import { InputFieldComponent } from "../../form/input/input-field.component";
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
@Component({
  selector: 'app-forgot-password-form',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, InputFieldComponent],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordFormComponent {
  private store: Store = inject(Store);
  private router: Router = inject(Router);
  forgotPasswordForm!: FormGroup;
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  private destroy$ = new Subject<void>();
  loading = false;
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
          // Reset form after successful request
          setTimeout(() => {
            this.forgotPasswordForm.reset();
            // Redirect to signin/login page after successful request
            this.router.navigate(['/signin']);
          }, 500);
        }
      });
  }

  ngOnInit() {
    this.forgotPasswordForm = new FormGroup({
      email: new FormControl('')
    });
  }
  onSubmit() {
    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }
    // Dispatch forgot password action
     this.store.dispatch(forgotPassword({ email: this.forgotPasswordForm.value.email }));
  }
}
