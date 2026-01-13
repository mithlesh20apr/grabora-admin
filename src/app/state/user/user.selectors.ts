import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UserState, adapter } from './user.reducer';

export const selectUserState = createFeatureSelector<UserState>('user');

// Get the selectors from the adapter
const { selectIds, selectEntities, selectAll, selectTotal } = adapter.getSelectors();

// Basic selectors
export const selectAllUsers = createSelector(selectUserState, selectAll);
export const selectUserEntities = createSelector(selectUserState, selectEntities);
export const selectUserIds = createSelector(selectUserState, selectIds);
export const selectUserTotal = createSelector(selectUserState, selectTotal);

export const selectCurrentUser = createSelector(
  selectUserState,
  (state: UserState) => state.currentUser
);

export const selectUserLoading = createSelector(
  selectUserState,
  (state: UserState) => state.loading
);

export const selectUserSuccess = createSelector(
  selectUserState,
  (state: UserState) => state.success
);

export const selectUserError = createSelector(
  selectUserState,
  (state: UserState) => state.error
);

// Filter selectors
export const selectUserById = (userId: string) =>
  createSelector(selectUserEntities, (entities) => entities[userId]);

export const selectUsersByRole = (role: string) =>
  createSelector(selectAllUsers, (users) =>
    users.filter((user) => user.role === role)
  );

export const selectVerifiedUsers = createSelector(selectAllUsers, (users) =>
  users.filter((user) => user.isEmailVerified === true)
);

export const selectUnverifiedUsers = createSelector(selectAllUsers, (users) =>
  users.filter((user) => user.isEmailVerified === false)
);
