import { createFeatureSelector, createSelector } from '@ngrx/store';
import { adapter, State } from './auth.reducer';

// Feature selector for auth state
export const selectAuthState = createFeatureSelector<State>('auth');

// Re-use NgRx Entity selectors
const { selectAll, selectEntities, selectIds, selectTotal } = adapter.getSelectors(selectAuthState as any);

export const selectAllUsers = selectAll;
export const selectUserEntities = selectEntities;
export const selectUserIds = selectIds;
export const selectUsersTotal = selectTotal;

export const selectAuthSuccess = createSelector(selectAuthState, (s) => s?.success);
export const selectAuthError = createSelector(selectAuthState, (s) => s?.error);
export const selectAuthLoading = createSelector(selectAuthState, (s) => s?.loading);
export const selectAuthMessage = createSelector(selectAuthState, (s) => s?.message);

// Returns the currently selected user if `selectedUserId` is set, otherwise return the first user in the collection (useful when only one user is stored)
export const selectCurrentUser = createSelector(
  selectAuthState,
  selectAllUsers,
  (state, users) => {
    const id = state?.selectedUserId;
    if (id && state && state.entities) {
      return (state.entities as any)[id] ?? users[0] ?? null;
    }
    return users[0] ?? null;
  }
);

export default {
  selectAuthState,
  selectAllUsers,
  selectUserEntities,
  selectUserIds,
  selectUsersTotal,
  selectCurrentUser,
  selectAuthSuccess,
  selectAuthError,
  selectAuthLoading,
  selectAuthMessage,
};
