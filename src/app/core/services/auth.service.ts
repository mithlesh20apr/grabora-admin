import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { map, catchError } from 'rxjs/operators';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AuthActions from '../../state/auth/auth.actions';
import { environment } from "../../../environments/environment";
import { User, SocialProvider, LinkedAccountsResponse, SocialVerifyPayload, SocialLinkPayload, SocialAuthResponse } from "../models/user.model";
@Injectable({
  providedIn: "root",
})
export class AuthService {
  private apiUrl = environment.apiUrl;
    private store = inject(Store);
    private tokenTimer: any = null;
    constructor(private http: HttpClient) {

    }
    
    getAllUsers(): Observable<User[]> {
        return this.http.get<any>(`${this.apiUrl}auth/get-all-users`)
            .pipe(
                map(response => {
                    // Handle different response formats
                    if (response?.data?.users) {
                        return response.data.users;
                    } else if (response?.users) {
                        return response.users;
                    } else if (Array.isArray(response?.data)) {
                        return response.data;
                    } else if (Array.isArray(response)) {
                        return response;
                    }
                    
                    return [];
                }),
                catchError((error: any) => {
                    throw error;
                })
            );
    }
    
    addUser(user: User): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}auth/register`, user);
    }
    loginUser(credentials: { email: string; password: string }): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}auth/login`, credentials);
    }
    logoutUser(): void {
        // Clear tokens from sessionStorage and localStorage
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('refreshToken');
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
    }
    refreshToken(refreshToken: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}auth/refresh-token`, { refreshToken });
    }
    verifyEmail(token: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}auth/verify-email/${token}`, {});
    }
    resendVerificationEmail(email: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}auth/resend-verification-email`, { email });
    }
    forgotPassword(email: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}auth/forgot-password`, { email });
    }
    resetForgotPassword(token: string, newPassword: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}auth/reset-forgot-password/${token}`, { newPassword });
    }
    changeCurrentPassword(currentPassword: string, newPassword: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}auth/change-current-password`, { currentPassword, newPassword });
    }
    currentUserProfile(): Observable<User> {
            return this.http.post<any>(`${this.apiUrl}auth/current-user`, {})
                .pipe(
                    map((res: any) => res?.data?.user as User)
                );
    }
    updateUserProfile(user: User): Observable<User> {
        return this.http.post<any>(`${this.apiUrl}auth/update-user`, user)
            .pipe(
                map((res: any) => res?.data?.user as User)
            );
    }

    // Get current logged-in user
    getCurrentUser(): Observable<User> {
        return this.http.post<any>(`${this.apiUrl}auth/current-user`, {})
            .pipe(map((res: any) => {
                // Handle different response formats
                let user = res?.data?.user || res?.data || res;
                
                // If users is an array, get the first item
                if (Array.isArray(user)) {
                    user = user[0];
                }
                
                return user;
            }));
    }

    // Admin user management methods
    getUserById(userId: string): Observable<User> {
        return this.http.get<any>(`${this.apiUrl}auth/users/${userId}`)
            .pipe(map((res: any) => {
                // Handle different response formats
                let user = res?.data?.user || res?.data?.users || res?.data || res;
                
                // If users is an array, get the first item
                if (Array.isArray(user)) {
                    user = user[0];
                }
                
                return user;
            }));
    }

    updateUser(userId: string, user: Partial<User>): Observable<User> {
        return this.http.post<any>(`${this.apiUrl}auth/update-user`, { ...user, id: userId, _id: userId })
            .pipe(map((res: any) => res?.data?.user as User));
    }

    // Upload avatar with user data using update-user API
    uploadAvatar(userId: string, formData: FormData): Observable<any> {
        // Add user ID to FormData
        formData.append('id', userId);
        formData.append('_id', userId);
        
        return this.http.post<any>(`${this.apiUrl}auth/update-user`, formData)
            .pipe(map((res: any) => {
                return res?.data?.user || res?.data || res;
            }));
    }

    // Create user with avatar
    createUserWithAvatar(formData: FormData): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}auth/register`, formData)
            .pipe(map((res: any) => {
                return res?.data?.user || res?.data || res;
            }));
    }

    deleteUser(userId: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}auth/users/${userId}`);
    }

    assignRole(userId: string, role: string): Observable<User> {
        return this.http.post<any>(`${this.apiUrl}auth/update-user`, { id: userId, _id: userId, role })
            .pipe(map((res: any) => res?.data?.user as User));
    }

    // JWT helpers and token timer
    private parseJwt(token: string): any {
        try {
            const payload = token.split('.')[1];
            return JSON.parse(atob(payload));
        } catch (e) {
            return null;
        }
    }

    private getTokenFromStorage(): string | null {
        return sessionStorage.getItem('token') || localStorage.getItem('token');
    }

    startTokenTimer(token?: string) {
        const t = token || this.getTokenFromStorage();
        if (!t) return;
        const payload = this.parseJwt(t);
        const exp = payload?.exp ? payload.exp * 1000 : null;
        if (!exp) return;
        const timeout = exp - Date.now();
        // If token already expired, dispatch logout immediately
        if (timeout <= 0) {
            this.store.dispatch(AuthActions.logoutUser());
            return;
        }
        // Clear existing timer
        this.clearTokenTimer();
        this.tokenTimer = setTimeout(() => {
            this.store.dispatch(AuthActions.logoutUser());
        }, timeout);
    }

    clearTokenTimer() {
        if (this.tokenTimer) {
            clearTimeout(this.tokenTimer);
            this.tokenTimer = null;
        }
    }

    // ==================== Social Authentication Methods ====================

    /**
     * Get the OAuth redirect URL for a provider (Google, Twitter, Facebook)
     * Opens in same window for redirect-based OAuth flow
     */
    getSocialLoginUrl(provider: SocialProvider): string {
        return `${this.apiUrl}auth/${provider}`;
    }

    /**
     * Initiate social login by redirecting to provider
     */
    initiateSocialLogin(provider: SocialProvider): void {
        window.location.href = this.getSocialLoginUrl(provider);
    }

    /**
     * Token-based social verification (for mobile/SPA apps using SDK)
     * Use when frontend gets OAuth token client-side
     */
    verifySocialToken(payload: SocialVerifyPayload): Observable<SocialAuthResponse> {
        return this.http.post<any>(`${this.apiUrl}auth/social/verify`, payload)
            .pipe(map((res: any) => res.data as SocialAuthResponse));
    }

    /**
     * Get linked social accounts for current user
     */
    getLinkedAccounts(): Observable<LinkedAccountsResponse> {
        return this.http.get<any>(`${this.apiUrl}auth/social/linked`)
            .pipe(map((res: any) => res.data as LinkedAccountsResponse));
    }

    /**
     * Link a social account to existing user
     */
    linkSocialAccount(payload: SocialLinkPayload): Observable<{ linkedAccounts: SocialProvider[] }> {
        return this.http.post<any>(`${this.apiUrl}auth/social/link`, payload)
            .pipe(map((res: any) => res.data));
    }

    /**
     * Unlink a social account from user
     */
    unlinkSocialAccount(provider: SocialProvider): Observable<{ linkedAccounts: SocialProvider[] }> {
        return this.http.delete<any>(`${this.apiUrl}auth/social/unlink/${provider}`)
            .pipe(map((res: any) => res.data));
    }

    // Periodic refresh removed - refresh handling moved to interceptor
    // updateUser(user: User): Observable<User> {
    //     return this.http.put<User>(`${this.apiUrl}users/${user.id}`, user);
    // }
}