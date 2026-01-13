import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { User } from '../../core/models/user.model';
import * as UserActions from './user.actions';

export interface UserState extends EntityState<User> {
  currentUser: User | null;
  loading: boolean;
  success: boolean;
  error: any;
}

export const adapter: EntityAdapter<User> = createEntityAdapter<User>({
  selectId: (user: User) => user._id || user.id || '',
});

export const initialState: UserState = adapter.getInitialState({
  currentUser: null,
  loading: false,
  success: false,
  error: null,
});

export const userReducer = createReducer(
  initialState,

  // Load users
  on(UserActions.loadUsers, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(UserActions.loadUsersSuccess, (state, { users }) =>
    adapter.setAll(Array.isArray(users) ? users : [], {
      ...state,
      loading: false,
      success: true,
      error: null,
    })
  ),
  on(UserActions.loadUsersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error,
  })),

  // Load user by ID
  on(UserActions.loadUserById, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(UserActions.loadUserByIdSuccess, (state, { user }) =>
    adapter.upsertOne(user, {
      ...state,
      currentUser: user,
      loading: false,
      success: true,
      error: null,
    })
  ),
  on(UserActions.loadUserByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error,
  })),

  // Create user
  on(UserActions.createUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(UserActions.createUserSuccess, (state, { user }) =>
    adapter.addOne(user, {
      ...state,
      loading: false,
      success: true,
      error: null,
    })
  ),
  on(UserActions.createUserFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error,
  })),

  // Update user
  on(UserActions.updateUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(UserActions.updateUserSuccess, (state, { user }) =>
    adapter.updateOne(
      { id: user._id || user.id || '', changes: user },
      {
        ...state,
        currentUser: state.currentUser?._id === user._id || state.currentUser?.id === user.id ? user : state.currentUser,
        loading: false,
        success: true,
        error: null,
      }
    )
  ),
  on(UserActions.updateUserFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error,
  })),

  // Delete user
  on(UserActions.deleteUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(UserActions.deleteUserSuccess, (state, { userId }) =>
    adapter.removeOne(userId, {
      ...state,
      currentUser: state.currentUser?._id === userId || state.currentUser?.id === userId ? null : state.currentUser,
      loading: false,
      success: true,
      error: null,
    })
  ),
  on(UserActions.deleteUserFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error,
  })),

  // Assign role
  on(UserActions.assignRole, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(UserActions.assignRoleSuccess, (state, { user }) =>
    adapter.updateOne(
      { id: user._id || user.id || '', changes: user },
      {
        ...state,
        loading: false,
        success: true,
        error: null,
      }
    )
  ),
  on(UserActions.assignRoleFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error,
  })),

  // Clear error
  on(UserActions.clearUserError, (state) => ({
    ...state,
    error: null,
  }))
);
