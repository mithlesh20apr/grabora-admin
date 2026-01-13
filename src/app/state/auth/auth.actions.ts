import {createAction, props} from '@ngrx/store';
import {Update, EntityMap, EntityMapOne, Predicate} from '@ngrx/entity';
import { User } from '../../core/models/user.model';

export const loadUsers = createAction('[User] Load Users', props<{ users: User[] }>());

// Registered above but missing below
export const addUser = createAction('[User] Add User', props<{ user: User }>());
export const addUserSuccess = createAction('[User] Add User Success', props<{ user: User }>());
export const addUserFailure = createAction('[User] Add User Failure', props<{ error: any }>());
export const upsertUser = createAction('[User] Upsert User', props<{ user: User }>());

// Authentication Actions
export const loginUser = createAction('[Auth] Login User', props<{ credentials: { email: string; password: string } }>());
export const loginUserSuccess = createAction('[Auth] Login User Success', props<{ user: User; token: string; refreshToken?: string }>());
export const loginUserFailure = createAction('[Auth] Login User Failure', props<{ error: any }>());

// New logout actions
export const logoutUser = createAction('[Auth] Logout User');
export const logoutUserSuccess = createAction('[Auth] Logout User Success');
export const logoutUserFailure = createAction('[Auth] Logout User Failure', props<{ error: any }>());

// Refresh Token Actions
export const refreshToken = createAction('[Auth] Refresh Token', props<{ refreshToken: string }>());
export const refreshTokenSuccess = createAction('[Auth] Refresh Token Success', props<{ token: string; refreshToken?: string }>());
export const refreshTokenFailure = createAction('[Auth] Refresh Token Failure', props<{ error: any }>());

// Email Verification and Password Management Actions
export const verifyEmail = createAction('[Auth] Verify Email', props<{ token: string }>());
export const verifyEmailSuccess = createAction('[Auth] Verify Email Success', props<{ message?: string }>());
export const verifyEmailFailure = createAction('[Auth] Verify Email Failure', props<{ error: any }>());

// Resend Verification Email Action
export const resendVerificationEmail = createAction('[Auth] Resend Verification Email', props<{ email: string }>());
export const resendVerificationEmailSuccess = createAction('[Auth] Resend Verification Email Success');
export const resendVerificationEmailFailure = createAction('[Auth] Resend Verification Email Failure', props<{ error: any }>());

// Forgot Password Actions
export const forgotPassword = createAction('[Auth] Forgot Password', props<{ email: string }>());
export const forgotPasswordSuccess = createAction('[Auth] Forgot Password Success');
export const forgotPasswordFailure = createAction('[Auth] Forgot Password Failure', props<{ error: any }>());

// Reset Forgot Password Actions
export const resetForgotPassword = createAction('[Auth] Reset Forgot Password', props<{ token: string; newPassword: string }>());
export const resetForgotPasswordSuccess = createAction('[Auth] Reset Forgot Password Success');
export const resetForgotPasswordFailure = createAction('[Auth] Reset Forgot Password Failure', props<{ error: any }>());

// Change Current Password Actions
export const changeCurrentPassword = createAction('[Auth] Change Current Password', props<{ currentPassword: string; newPassword: string }>());
export const changeCurrentPasswordSuccess = createAction('[Auth] Change Current Password Success');
export const changeCurrentPasswordFailure = createAction('[Auth] Change Current Password Failure', props<{ error: any }>());

// Load Current User Profile Actions
export const loadCurrentUserProfile = createAction('[Auth] Load Current User Profile');
export const loadCurrentUserProfileSuccess = createAction('[Auth] Load Current User Profile Success', props<{ user: User }>());
export const loadCurrentUserProfileFailure = createAction('[Auth] Load Current User Profile Failure', props<{ error: any }>());

// Update User Profile Actions
export const updateUserProfile = createAction('[Auth] Update User Profile', props<{ user: User }>());
export const updateUserProfileSuccess = createAction('[Auth] Update User Profile Success', props<{ user: User }>());
export const updateUserProfileFailure = createAction('[Auth] Update User Profile Failure', props<{ error: any }>());