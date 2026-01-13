import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { verifyEmail } from '../../../../state/auth/auth.actions';
import { Store } from '@ngrx/store';
import { inject } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
@Component({
  selector: 'app-verify-email-form',
  imports: [CommonModule, RouterModule],
  templateUrl: './verify-email.component.html',
  styleUrls: ['./verify-email.component.css']
})
export class VerifyEmailFormComponent {
  private store: Store = inject(Store);
  private router: Router = inject(Router)
  loading = false;
  token: string = '';
  statusMessage: string = 'A verification link has been sent to your email address. Please check your inbox and click on the link to verify your account.';
  private destroy$ = new Subject<void>();
  private route: ActivatedRoute = inject(ActivatedRoute);
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  constructor() { 
    // Subscribe to verify email message from store and show it
    this.store.select((state: any) => state.auth?.message)
      .pipe(takeUntil(this.destroy$))
      .subscribe((msg) => {
        if (msg) {
          this.loading = false;
          this.statusMessage = msg;
        
        }
      });

    // Subscribe to error state to clear loading when API returns an error
    this.store.select((state: any) => state.auth?.error)
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        if (error) {
          this.loading = false;
          this.statusMessage = typeof error === 'string' ? error : 'There was an error verifying your email. Please try again later.';
        }
      });
  }
  ngOnInit() {
    this.loading = true;
     this.route.queryParamMap.subscribe(params => {
      this.token = params.get('token') || '';
    });
    this.store.dispatch(verifyEmail({ token: this.token }));
  }
  
}
