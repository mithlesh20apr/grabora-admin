import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import * as UserActions from './user.actions';

@Injectable()
export class UserEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);

  constructor() {}

  // Load all users
  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.loadUsers),
      switchMap(() =>
        this.authService.getAllUsers().pipe(
          map((users) => UserActions.loadUsersSuccess({ users })),
          catchError((error) => {
            return of(UserActions.loadUsersFailure({ error }));
          })
        )
      )
    )
  );

  // Load user by ID
  loadUserById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.loadUserById),
      switchMap(({ userId }) =>
        this.authService.getUserById(userId).pipe(
          map((user) => UserActions.loadUserByIdSuccess({ user })),
          catchError((error) => {
            return of(UserActions.loadUserByIdFailure({ error }));
          })
        )
      )
    )
  );

  // Create user
  createUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.createUser),
      switchMap(({ user }) =>
        this.authService.addUser(user).pipe(
          map((response: any) => {
            const newUser = response?.data?.user || response;
            return UserActions.createUserSuccess({ user: newUser });
          }),
          catchError((error) => of(UserActions.createUserFailure({ error })))
        )
      )
    )
  );

  // Update user
  updateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.updateUser),
      switchMap(({ userId, user }) =>
        this.authService.updateUser(userId, user).pipe(
          map((updatedUser) => UserActions.updateUserSuccess({ user: updatedUser })),
          catchError((error) => of(UserActions.updateUserFailure({ error })))
        )
      )
    )
  );

  // Delete user
  deleteUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.deleteUser),
      switchMap(({ userId }) =>
        this.authService.deleteUser(userId).pipe(
          map(() => UserActions.deleteUserSuccess({ userId })),
          catchError((error) => of(UserActions.deleteUserFailure({ error })))
        )
      )
    )
  );

  // Assign role
  assignRole$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.assignRole),
      switchMap(({ userId, role }) =>
        this.authService.assignRole(userId, role).pipe(
          map((user) => UserActions.assignRoleSuccess({ user })),
          catchError((error) => of(UserActions.assignRoleFailure({ error })))
        )
      )
    )
  );
}
