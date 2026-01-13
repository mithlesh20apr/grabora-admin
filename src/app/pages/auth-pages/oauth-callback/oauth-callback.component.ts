import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <div class="text-center">
        @if (loading) {
          <div class="mb-4">
            <svg class="animate-spin h-12 w-12 text-brand-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h2 class="text-xl font-semibold text-gray-800 dark:text-white mb-2">
            Completing Sign In...
          </h2>
          <p class="text-gray-600 dark:text-gray-400">
            Please wait while we verify your account.
          </p>
        }
        
        @if (error) {
          <div class="mb-4">
            <svg class="h-12 w-12 text-error-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 class="text-xl font-semibold text-gray-800 dark:text-white mb-2">
            Authentication Failed
          </h2>
          <p class="text-gray-600 dark:text-gray-400 mb-4">
            {{ errorMessage }}
          </p>
          <a 
            routerLink="/signin" 
            class="inline-flex items-center px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors">
            Back to Sign In
          </a>
        }
      </div>
    </div>
  `
})
export class OAuthCallbackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);
  private toastr = inject(ToastrService);

  loading = true;
  error = false;
  errorMessage = '';

  ngOnInit(): void {
    this.handleCallback();
  }

  private handleCallback(): void {
    // Get query params from the OAuth redirect
    const queryParams = this.route.snapshot.queryParams;
    
    // Check for error from OAuth provider
    if (queryParams['error']) {
      this.showError(queryParams['error_description'] || 'Authentication was cancelled or failed.');
      return;
    }

    // Check for tokens directly in URL (if backend redirects with tokens)
    const accessToken = queryParams['accessToken'] || queryParams['token'];
    const refreshToken = queryParams['refreshToken'];

    if (accessToken) {
      // Store tokens and redirect to dashboard
      localStorage.setItem('accessToken', accessToken);
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      
      this.toastr.success('Successfully signed in!', 'Welcome');
      this.router.navigate(['/dashboard']);
      return;
    }

    // Check for authorization code (if using code flow)
    const code = queryParams['code'];
    const state = queryParams['state'];
    const provider = this.route.snapshot.paramMap.get('provider');

    if (code && provider) {
      // Exchange code for tokens via backend
      this.exchangeCodeForTokens(provider, code, state);
      return;
    }

    // If no valid params, show error
    this.showError('Invalid callback parameters. Please try signing in again.');
  }

  private exchangeCodeForTokens(provider: string, code: string, state: string | null): void {
    // The backend should handle the code exchange
    // This is typically done server-side to keep client_secret secure
    // For now, we'll just redirect to the backend endpoint that handles this
    
    const backendCallbackUrl = `${this.authService['apiUrl']}/auth/${provider}/callback?code=${code}${state ? `&state=${state}` : ''}`;
    
    // Redirect to backend to complete the OAuth flow
    window.location.href = backendCallbackUrl;
  }

  private showError(message: string): void {
    this.loading = false;
    this.error = true;
    this.errorMessage = message;
    this.toastr.error(message, 'Authentication Error');
  }
}
