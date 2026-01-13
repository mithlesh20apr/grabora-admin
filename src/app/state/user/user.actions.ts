import { createAction, props } from '@ngrx/store';
import { User } from '../../core/models/user.model';

// Load all users
export const loadUsers = createAction('[User] Load Users');
export const loadUsersSuccess = createAction(
  '[User] Load Users Success',
  props<{ users: User[] }>()
);
export const loadUsersFailure = createAction(
  '[User] Load Users Failure',
  props<{ error: any }>()
);

// Load user by ID
export const loadUserById = createAction(
  '[User] Load User By ID',
  props<{ userId: string }>()
);
export const loadUserByIdSuccess = createAction(
  '[User] Load User By ID Success',
  props<{ user: User }>()
);
export const loadUserByIdFailure = createAction(
  '[User] Load User By ID Failure',
  props<{ error: any }>()
);

// Create user
export const createUser = createAction(
  '[User] Create User',
  props<{ user: User }>()
);
export const createUserSuccess = createAction(
  '[User] Create User Success',
  props<{ user: User }>()
);
export const createUserFailure = createAction(
  '[User] Create User Failure',
  props<{ error: any }>()
);

// Update user
export const updateUser = createAction(
  '[User] Update User',
  props<{ userId: string; user: Partial<User> }>()
);
export const updateUserSuccess = createAction(
  '[User] Update User Success',
  props<{ user: User }>()
);
export const updateUserFailure = createAction(
  '[User] Update User Failure',
  props<{ error: any }>()
);

// Delete user
export const deleteUser = createAction(
  '[User] Delete User',
  props<{ userId: string }>()
);
export const deleteUserSuccess = createAction(
  '[User] Delete User Success',
  props<{ userId: string }>()
);
export const deleteUserFailure = createAction(
  '[User] Delete User Failure',
  props<{ error: any }>()
);

// Assign role
export const assignRole = createAction(
  '[User] Assign Role',
  props<{ userId: string; role: string }>()
);
export const assignRoleSuccess = createAction(
  '[User] Assign Role Success',
  props<{ user: User }>()
);
export const assignRoleFailure = createAction(
  '[User] Assign Role Failure',
  props<{ error: any }>()
);

// Clear error
export const clearUserError = createAction('[User] Clear Error');
