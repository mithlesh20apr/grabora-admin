import {Action , createReducer, on} from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { User } from '../../core/models/user.model';
import * as AuthActions from './auth.actions';

export interface State extends EntityState<User> {
  // additional entities state properties
  selectedUserId: string | null;
  loading: boolean;
  success: boolean;
  error: any;
  message?: string | null;
}
export const adapter: EntityAdapter<User> = createEntityAdapter<User>({
  // The User model doesn't include a numeric `id` field. Use `username` as the entity id
  // and fall back to `email` when username is not available. This prevents
  // the "selectId returned undefined" runtime error from NgRx Entity.
  selectId: (user: User) => user.username ?? user.email ?? ''
});

export const initialState: State = adapter.getInitialState({
  // additional entity state properties
  selectedUserId: null,
  loading: false,
  success: false,
  error: null,
  message: null,
});

export const authReducer = createReducer(
    initialState,
    on(AuthActions.loadUsers, (state, { users }) =>
      adapter.setAll(Array.isArray(users) ? users : [], state)
    ),
    // Registered above but missing below
    on(AuthActions.addUser, (state, { user }) =>
      ({ ...state, loading: true, success: false, error: null })
    ),
    on(AuthActions.addUserSuccess, (state, { user }) =>
      adapter.addOne(user, { ...state, loading: false, success: true, error: null })
    ),
    on(AuthActions.addUserFailure, (state, { error }) =>
      ({ ...state, loading: false, success: false, error })
    ),
    on(AuthActions.upsertUser, (state, { user }) =>
      adapter.upsertOne(user, state)
    ),
    // Authentication Handlers
    on(AuthActions.loginUserSuccess, (state, { user, token }) =>
      adapter.upsertOne(user, { ...state, loading: false, selectedUserId: user.username ?? user.email ?? null, success: true, error: null })
    ),
    on(AuthActions.loginUserFailure, (state, { error }) =>
      ({ ...state, loading: false, success: false, error })
    ),
    on(AuthActions.loginUser, (state) =>
      ({ ...state, loading: true, success: false, error: null })
    ),
    // New logout handlers
    on(AuthActions.logoutUserSuccess, (state) =>
      ({ ...state, selectedUserId: null, success: true, error: null })
    ),
    on(AuthActions.logoutUserFailure, (state, { error }) =>
      ({ ...state, success: false, error })
    ),
    on(AuthActions.logoutUser, (state) =>
      ({ ...state, success: false, error: null })
    ),
    // Refresh Token Handlers
    on(AuthActions.refreshTokenSuccess, (state) =>
      ({ ...state, success: true, error: null })
    ),
    on(AuthActions.refreshTokenFailure, (state, { error }) =>
      ({ ...state, success: false, error })
    ),
    on(AuthActions.refreshToken, (state) =>
      ({ ...state, success: false, error: null })
    ),
    // Email Verification and Password Management Handlers
    on(AuthActions.verifyEmailSuccess, (state, { message }) =>
      ({ ...state, loading: false, success: true, error: null, message: message ?? null })
    ),
    on(AuthActions.verifyEmailFailure, (state, { error }) =>
        ({ ...state, loading: false, success: false, error, message: error?.message ?? null })
    ),
    on(AuthActions.verifyEmail, (state) =>
      ({ ...state, loading: true, success: false, error: null })
    ),
    // Resend Verification Email Handlers
    on(AuthActions.resendVerificationEmailSuccess, (state) =>
        ({ ...state, loading: false, success: true, error: null })
    ),
    on(AuthActions.resendVerificationEmailFailure, (state, { error }) =>
        ({ ...state, loading: false, success: false, error })
    ),
    on(AuthActions.resendVerificationEmail, (state) =>
      ({ ...state, loading: true, success: false, error: null })
    ),
    // Forgot Password Handlers
    on(AuthActions.forgotPasswordSuccess, (state) =>
        ({ ...state, loading: false, success: true, error: null })
    ),
    on(AuthActions.forgotPasswordFailure, (state, { error }) => 
        ({ ...state, loading: false, success: false, error })
    ),
    on(AuthActions.forgotPassword, (state) =>
        ({ ...state, loading: true, success: false, error: null })
    ),
    // Reset Forgot Password Handlers
    on(AuthActions.resetForgotPasswordSuccess, (state) =>
        ({ ...state, loading: false, success: true, error: null })
    ),
    on(AuthActions.resetForgotPasswordFailure, (state, { error }) =>
        ({ ...state, loading: false, success: false, error })
    ),
    on(AuthActions.resetForgotPassword, (state) =>
        ({ ...state, loading: true, success: false, error: null })
    ),
    // Change Current Password Handlers
    on(AuthActions.changeCurrentPasswordSuccess, (state) =>
        ({ ...state, loading: false, success: true, error: null })
    ),
    on(AuthActions.changeCurrentPasswordFailure, (state, { error }) =>
        ({ ...state, loading: false, success: false, error })
    ),
    on(AuthActions.changeCurrentPassword, (state) =>
        ({ ...state, loading: true, success: false, error: null })
    ),
    // Load Current User Profile Handlers
    on(AuthActions.loadCurrentUserProfileSuccess, (state, { user }) => {
      if (!user) {
        return { ...state, loading: false, success: true, error: null };
      }
      return adapter.upsertOne(user, { ...state, loading: false, selectedUserId: user.username ?? user.email ?? null, success: true, error: null });
    }),
    on(AuthActions.loadCurrentUserProfileFailure, (state, { error }) =>
      ({ ...state, loading: false, success: false, error })
    ),
    on(AuthActions.loadCurrentUserProfile, (state) =>
      ({ ...state, loading: true, success: false, error: null })
    ),

    // Update User Profile Handlers
    on(AuthActions.updateUserProfileSuccess, (state, { user }) => {
      if (!user) {
        return { ...state, loading: false, success: true, error: null };
      }
      return adapter.upsertOne(user, { ...state, loading: false, selectedUserId: user.username ?? user.email ?? null, success: true, error: null });
    }),
    on(AuthActions.updateUserProfileFailure, (state, { error }) =>
      ({ ...state, loading: false, success: false, error })
    ),
    on(AuthActions.updateUserProfile, (state) =>
      ({ ...state, loading: true, success: false, error: null })
    )
);