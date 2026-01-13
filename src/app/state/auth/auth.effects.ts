import { Injectable, inject } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { AuthService } from "../../core/services/auth.service";
import * as AuthActions from "./auth.actions";
import { EMPTY } from "rxjs";
import { mergeMap, map, catchError, tap } from "rxjs/operators";
import { User } from "../../core/models/user.model";
import { ToastrService } from "ngx-toastr";
import { Router } from "@angular/router";
@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);
  private toastr = inject(ToastrService);
  private router = inject(Router);
    // REMOVED: This effect was causing infinite loop by dispatching the same action it listens to
    // The user list should be loaded using UserActions.loadUsers in user.effects.ts instead
    // loadUsers$ = createEffect(() =>
    //     this.actions$.pipe(
    //         ofType(AuthActions.loadUsers),
    //         mergeMap(() => this.authService.getAllUsers().pipe(
    //             map((users: User[]) => AuthActions.loadUsers({ users })),
    //             catchError(() => EMPTY)
    //         ))
    //     )
    // );
    // Effect for adding a new user
    addUser$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.addUser),
            mergeMap(action => this.authService.addUser(action.user).pipe(
                map((response: any) => {
                  const user = response.data || action.user;
                  return AuthActions.addUserSuccess({ user });
                }),
                tap(() => this.toastr.success('User created successfully!', 'Success')),
                catchError((error) => {
                    // Extract error message from the response format:
                    // { success: false, message: "Validation Error", errors: [{ body: "Username must be in lowercase" }], data: null }
                    let errorMsg = 'Failed to create user';

                    if (error?.error) {
                        const err = error.error;
                        if (err.errors && Array.isArray(err.errors) && err.errors.length > 0) {
                            // Join multiple validation error bodies
                            errorMsg = err.errors.map((e: any) => e.body || e.message).join(', ');
                        } else if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }

                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.addUserFailure({ error: errorMsg })];
                })
            ))
        )
    );
    // New effect for user login
    loginUser$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.loginUser),
            mergeMap(action => this.authService.loginUser(action.credentials).pipe(
                map((response: any) => {
                  const user = response.data.user;
                  const accessToken = response.data.tokens.accessToken;
                  const refreshToken = response.data.tokens.refreshToken;
                  return AuthActions.loginUserSuccess({ user, token: accessToken, refreshToken });
                }),
                tap((actionResult: any) => {
                    // Persist tokens to sessionStorage on successful login
                    if (actionResult?.token) {
                        try {
                            this.router.navigate(['/dashboard']);
                            sessionStorage.setItem('token', actionResult.token);
                            if (actionResult.refreshToken) {
                                sessionStorage.setItem('refreshToken', actionResult.refreshToken);
                            }
                            // start token expiry timer
                            try { this.authService.startTokenTimer(actionResult.token); } catch (e) { /* ignore */ }
                            // periodic refresh moved to interceptor; no-op here
                        } catch (e) {
                            // ignore storage errors
                        }
                    }
                    this.toastr.success('Login successful!', 'Success');
                }),
                catchError((error) => {
                    let errorMsg = 'Login failed';
                    if (error?.error) {
                        const err = error.error;
                        if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }
                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.loginUserFailure({ error: errorMsg })];
                })
            ))
        )
    );
    // Additional effects for logout, token refresh, email verification, etc. can be added here
    logoutUser$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.logoutUser),
                tap(() => {
                this.authService.logoutUser();
                try { this.authService.clearTokenTimer(); } catch (e) { /* ignore */ }
                // periodic refresh moved to interceptor; nothing to clear here
                this.toastr.success('Logged out successfully!', 'Success');
                this.router.navigate(['/signin']);
            })
        ),
        { dispatch: false }
    );

    // refreshTokens
    refreshToken$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.refreshToken),
            mergeMap(action => this.authService.refreshToken(action.refreshToken).pipe(
                map((response: any) => {
                    const accessToken = response.data.tokens.accessToken;
                    const refreshToken = response.data.tokens.refreshToken;
                    return AuthActions.refreshTokenSuccess({ token: accessToken, refreshToken });
                }),
                tap((actionResult: any) => {
                    // Persist refreshed tokens and restart timer
                    try {
                        if (actionResult?.token) {
                            sessionStorage.setItem('token', actionResult.token);
                        }
                        if (actionResult?.refreshToken) {
                            sessionStorage.setItem('refreshToken', actionResult.refreshToken);
                        }
                            try { this.authService.startTokenTimer(actionResult.token); } catch (e) { /* ignore */ }
                            // periodic refresh moved to interceptor; no-op here
                    } catch (e) {
                        // ignore storage errors
                    }
                }),
                catchError((error) => {
                    let errorMsg = 'Token refresh failed';
                    if (error?.error) {
                        const err = error.error;
                        if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }
                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.refreshTokenFailure({ error: errorMsg })];
                })
            ))
        )
    );

    // verfiyEmail
    verifyEmail$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.verifyEmail),
            mergeMap(action => this.authService.verifyEmail(action.token).pipe(
                map((response: any) => AuthActions.verifyEmailSuccess({ message: response?.message })),
                tap((payload: any) => {
                    if (payload?.message) {
                        this.toastr.success(payload.message, 'Success');
                    } else {
                        this.toastr.success('Email verified successfully!', 'Success');
                    }
                }),
                catchError((error) => {
                    let errorMsg = 'Email verification failed';
                    if (error?.error) {
                        const err = error.error;
                        if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }
                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.verifyEmailFailure({ error: errorMsg })];
                })
            ))
        )
    );
    // Resend Verification Email
    resendVerificationEmail$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.resendVerificationEmail),
            mergeMap(action => this.authService.resendVerificationEmail(action.email).pipe(
                map(() => AuthActions.resendVerificationEmailSuccess()),
                tap(() => this.toastr.success('Verification email resent successfully!', 'Success')),
                catchError((error) => {
                    let errorMsg = 'Resend verification email failed';
                    if (error?.error) {
                        const err = error.error;
                        if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }
                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.resendVerificationEmailFailure({ error: errorMsg })];
                })
            ))
        )
    );
    // Forgot Password
    forgotPassword$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.forgotPassword),
            mergeMap(action => this.authService.forgotPassword(action.email).pipe(
                map(() => AuthActions.forgotPasswordSuccess()),
                tap(() => this.toastr.success('Password reset email sent successfully!', 'Success')),
                catchError((error) => {
                    let errorMsg = 'Forgot password request failed';
                    if (error?.error) {
                        const err = error.error;
                        if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }
                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.forgotPasswordFailure({ error: errorMsg })];
                })
            ))
        )
    );

// Reset forgot Password
    resetForgotPassword$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.resetForgotPassword),
            mergeMap(action => this.authService.resetForgotPassword(action.token, action.newPassword).pipe(
                map(() => AuthActions.resetForgotPasswordSuccess()),
                tap(() => this.toastr.success('Password has been reset successfully!', 'Success')),
                catchError((error) => {
                    let errorMsg = 'Reset forgot password failed';
                    if (error?.error) {
                        const err = error.error;
                        if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }
                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.resetForgotPasswordFailure({ error: errorMsg })];
                })
            ))
        )
    )
    // Change Current Password
    changeCurrentPassword$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.changeCurrentPassword),
            mergeMap(action => this.authService.changeCurrentPassword(action.currentPassword, action.newPassword).pipe(
                map(() => AuthActions.changeCurrentPasswordSuccess()),
                tap(() => this.toastr.success('Password changed successfully!', 'Success')),
                catchError((error) => {
                    let errorMsg = 'Change current password failed';
                    if (error?.error) {
                        const err = error.error;
                        if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }
                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.changeCurrentPasswordFailure({ error: errorMsg })];
                })
            ))
        )
    );

    // Load Current User Profile
    loadCurrentUserProfile$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.loadCurrentUserProfile),
            mergeMap(() => this.authService.currentUserProfile().pipe(
                map((user: User) => AuthActions.loadCurrentUserProfileSuccess({ user })),
                catchError((error) => {
                    let errorMsg = 'Load current user profile failed';
                    if (error?.error) {
                        const err = error.error;
                        if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }
                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.loadCurrentUserProfileFailure({ error: errorMsg })];
                })
            ))
        )
    );

    // Update User Profile
    updateUserProfile$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.updateUserProfile),
            mergeMap(action => this.authService.updateUserProfile(action.user).pipe(
                map((user: User) => AuthActions.updateUserProfileSuccess({ user })),
                tap(() => this.toastr.success('User profile updated successfully!', 'Success')),
                catchError((error) => {
                    let errorMsg = 'Update user profile failed';
                    if (error?.error) {
                        const err = error.error;
                        if (err.message) {
                            errorMsg = err.message;
                        }
                    } else if (error?.message) {
                        errorMsg = error.message;
                    }
                    this.toastr.error(errorMsg, 'Error');
                    return [AuthActions.updateUserProfileFailure({ error: errorMsg })];
                })
            ))
        )
    );
}