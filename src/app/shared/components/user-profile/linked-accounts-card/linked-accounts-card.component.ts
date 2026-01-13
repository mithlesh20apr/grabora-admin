import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { SocialProvider, LinkedAccountsResponse, LinkedAccount as LinkedAccountModel } from '../../../../core/models/user.model';

interface AccountDisplay {
  provider: SocialProvider;
  name: string;
  icon: string;
  connected: boolean;
  connectedAt?: Date;
  canUnlink: boolean;
}

@Component({
  selector: 'app-linked-accounts-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div class="flex items-center justify-between mb-5 lg:mb-7">
        <h4 class="text-lg font-semibold text-gray-800 dark:text-white/90">
          Linked Accounts
        </h4>
        @if (loading) {
          <svg class="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        }
      </div>

      <p class="mb-5 text-sm text-gray-500 dark:text-gray-400">
        Connect your social accounts for faster sign-in and enhanced security.
      </p>

      <div class="space-y-4">
        @for (account of accounts; track account.provider) {
          <div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
            <div class="flex items-center gap-3">
              <!-- Provider Icon -->
              <div class="flex items-center justify-center w-10 h-10 rounded-full" 
                   [ngClass]="{
                     'bg-red-100 dark:bg-red-900/30': account.provider === 'google',
                     'bg-gray-200 dark:bg-gray-700': account.provider === 'twitter',
                     'bg-blue-100 dark:bg-blue-900/30': account.provider === 'facebook'
                   }">
                @switch (account.provider) {
                  @case ('google') {
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18.7511 10.1944C18.7511 9.47495 18.6915 8.94995 18.5626 8.40552H10.1797V11.6527H15.1003C15.0011 12.4597 14.4654 13.675 13.2749 14.4916L13.2582 14.6003L15.9087 16.6126L16.0924 16.6305C17.7788 15.1041 18.7511 12.8583 18.7511 10.1944Z" fill="#4285F4"/>
                      <path d="M10.1788 18.75C12.5895 18.75 14.6133 17.9722 16.0915 16.6305L13.274 14.4916C12.5201 15.0068 11.5081 15.3666 10.1788 15.3666C7.81773 15.3666 5.81379 13.8402 5.09944 11.7305L4.99473 11.7392L2.23868 13.8295L2.20264 13.9277C3.67087 16.786 6.68674 18.75 10.1788 18.75Z" fill="#34A853"/>
                      <path d="M5.10014 11.7305C4.91165 11.186 4.80257 10.6027 4.80257 9.99992C4.80257 9.3971 4.91165 8.81379 5.09022 8.26935L5.08523 8.1534L2.29464 6.02954L2.20333 6.0721C1.5982 7.25823 1.25098 8.5902 1.25098 9.99992C1.25098 11.4096 1.5982 12.7415 2.20333 13.9277L5.10014 11.7305Z" fill="#FBBC05"/>
                      <path d="M10.1789 4.63331C11.8554 4.63331 12.9864 5.34303 13.6312 5.93612L16.1511 3.525C14.6035 2.11528 12.5895 1.25 10.1789 1.25C6.68676 1.25 3.67088 3.21387 2.20264 6.07218L5.08953 8.26943C5.81381 6.15972 7.81776 4.63331 10.1789 4.63331Z" fill="#EB4335"/>
                    </svg>
                  }
                  @case ('twitter') {
                    <svg width="20" height="20" viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg" class="fill-gray-800 dark:fill-white">
                      <path d="M15.6705 1.875H18.4272L12.4047 8.75833L19.4897 18.125H13.9422L9.59717 12.4442L4.62554 18.125H1.86721L8.30887 10.7625L1.51221 1.875H7.20054L11.128 7.0675L15.6705 1.875ZM14.703 16.475H16.2305L6.37054 3.43833H4.73137L14.703 16.475Z"/>
                    </svg>
                  }
                  @case ('facebook') {
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 10C20 4.47715 15.5229 0 10 0C4.47715 0 0 4.47715 0 10C0 14.9912 3.65684 19.1283 8.4375 19.8785V12.8906H5.89844V10H8.4375V7.79688C8.4375 5.29063 9.93047 3.90625 12.2146 3.90625C13.3084 3.90625 14.4531 4.10156 14.4531 4.10156V6.5625H13.1922C11.95 6.5625 11.5625 7.3334 11.5625 8.125V10H14.3359L13.8926 12.8906H11.5625V19.8785C16.3432 19.1283 20 14.9912 20 10Z" fill="#1877F2"/>
                      <path d="M13.8926 12.8906L14.3359 10H11.5625V8.125C11.5625 7.3334 11.95 6.5625 13.1922 6.5625H14.4531V4.10156C14.4531 4.10156 13.3084 3.90625 12.2146 3.90625C9.93047 3.90625 8.4375 5.29063 8.4375 7.79688V10H5.89844V12.8906H8.4375V19.8785C8.9472 19.9595 9.46875 20 10 20C10.5313 20 11.0528 19.9595 11.5625 19.8785V12.8906H13.8926Z" fill="white"/>
                    </svg>
                  }
                }
              </div>

              <div>
                <h5 class="text-sm font-medium text-gray-800 dark:text-white/90">
                  {{ account.name }}
                </h5>
                @if (account.connected) {
                  <p class="text-xs text-success-500">Connected</p>
                } @else {
                  <p class="text-xs text-gray-500 dark:text-gray-400">Not connected</p>
                }
              </div>
            </div>

            <div>
              @if (account.connected) {
                <button 
                  (click)="unlinkAccount(account.provider)"
                  [disabled]="!account.canUnlink || actionLoading === account.provider"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-error-600 bg-error-50 rounded-lg hover:bg-error-100 dark:bg-error-900/30 dark:text-error-400 dark:hover:bg-error-900/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  @if (actionLoading === account.provider) {
                    <svg class="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  }
                  @if (!account.canUnlink) {
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                    Primary
                  } @else {
                    Disconnect
                  }
                </button>
              } @else {
                <button 
                  (click)="linkAccount(account.provider)"
                  [disabled]="actionLoading === account.provider"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 dark:bg-brand-900/30 dark:text-brand-400 dark:hover:bg-brand-900/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  @if (actionLoading === account.provider) {
                    <svg class="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  }
                  Connect
                </button>
              }
            </div>
          </div>
        }
      </div>

      @if (!canUnlinkAny) {
        <div class="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
          <p class="text-xs text-amber-700 dark:text-amber-400">
            <svg class="inline-block w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
            You need at least one login method. Add a password or connect another account before disconnecting.
          </p>
        </div>
      }
    </div>
  `
})
export class LinkedAccountsCardComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private toastr = inject(ToastrService);
  private destroy$ = new Subject<void>();

  loading = false;
  actionLoading: SocialProvider | null = null;
  canUnlinkAny = true;
  authProvider: string = 'local';

  accounts: AccountDisplay[] = [
    { provider: 'google', name: 'Google', icon: 'google', connected: false, canUnlink: true },
    { provider: 'twitter', name: 'X (Twitter)', icon: 'twitter', connected: false, canUnlink: true },
    { provider: 'facebook', name: 'Facebook', icon: 'facebook', connected: false, canUnlink: true }
  ];

  ngOnInit(): void {
    this.loadLinkedAccounts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadLinkedAccounts(): void {
    this.loading = true;
    this.authService.getLinkedAccounts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: LinkedAccountsResponse) => {
          this.loading = false;
          this.authProvider = response.authProvider;
          this.canUnlinkAny = response.canUnlink;

          // Update accounts based on response
          this.accounts = this.accounts.map(account => {
            const linkedAccount = response.linkedAccounts.find(
              la => la.provider === account.provider
            );
            return {
              ...account,
              connected: !!linkedAccount,
              connectedAt: linkedAccount?.linkedAt ? new Date(linkedAccount.linkedAt) : undefined,
              canUnlink: response.canUnlink && linkedAccount?.provider !== this.authProvider
            };
          });
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  linkAccount(provider: SocialProvider): void {
    this.actionLoading = provider;
    // Redirect to OAuth flow - backend should handle linking to existing account
    this.authService.initiateSocialLogin(provider);
  }

  unlinkAccount(provider: SocialProvider): void {
    this.actionLoading = provider;
    this.authService.unlinkSocialAccount(provider)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.actionLoading = null;
          this.toastr.success(`${this.getProviderName(provider)} account disconnected`, 'Success');
          this.loadLinkedAccounts();
        },
        error: (error) => {
          this.actionLoading = null;
          this.toastr.error(
            error.error?.message || `Failed to disconnect ${this.getProviderName(provider)}`,
            'Error'
          );
        }
      });
  }

  private getProviderName(provider: SocialProvider): string {
    const names: Record<SocialProvider, string> = {
      google: 'Google',
      twitter: 'X (Twitter)',
      facebook: 'Facebook'
    };
    return names[provider];
  }
}
