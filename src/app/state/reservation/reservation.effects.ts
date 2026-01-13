import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { ReservationService } from '../../core/services/reservation.service';
import * as ReservationActions from './reservation.actions';

@Injectable()
export class ReservationEffects {
  private actions$ = inject(Actions);
  private reservationService = inject(ReservationService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  loadReservations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationActions.loadReservations),
      switchMap(({ filters }) =>
        this.reservationService.getAllReservations(filters).pipe(
          map(reservations => ReservationActions.loadReservationsSuccess({ reservations })),
          catchError(error => of(ReservationActions.loadReservationsFailure({ error })))
        )
      )
    )
  );

  loadReservationById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationActions.loadReservationById),
      switchMap(({ id }) =>
        this.reservationService.getReservationById(id).pipe(
          map(reservation => ReservationActions.loadReservationByIdSuccess({ reservation })),
          catchError(error => of(ReservationActions.loadReservationByIdFailure({ error })))
        )
      )
    )
  );

  loadReservationByReservationId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationActions.loadReservationByReservationId),
      switchMap(({ reservationId }) =>
        this.reservationService.getReservationByReservationId(reservationId).pipe(
          map(reservation => ReservationActions.loadReservationByReservationIdSuccess({ reservation })),
          catchError(error => of(ReservationActions.loadReservationByReservationIdFailure({ error })))
        )
      )
    )
  );

  loadReservationsByUserId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationActions.loadReservationsByUserId),
      switchMap(({ userId }) =>
        this.reservationService.getReservationsByUserId(userId).pipe(
          map(reservations => ReservationActions.loadReservationsByUserIdSuccess({ reservations })),
          catchError(error => of(ReservationActions.loadReservationsByUserIdFailure({ error })))
        )
      )
    )
  );

  createReservation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationActions.createReservation),
      switchMap(({ reservation }) =>
        this.reservationService.createReservation(reservation).pipe(
          map(reservation => ReservationActions.createReservationSuccess({ reservation })),
          catchError(error => of(ReservationActions.createReservationFailure({ error })))
        )
      )
    )
  );

  createReservationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReservationActions.createReservationSuccess),
        tap(() => {
          this.toastr.success('Reservation created successfully');
          this.router.navigate(['/dashboard/reservations']);
        })
      ),
    { dispatch: false }
  );

  updateReservation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationActions.updateReservation),
      switchMap(({ id, reservation }) =>
        this.reservationService.updateReservation(id, reservation).pipe(
          map(reservation => ReservationActions.updateReservationSuccess({ reservation })),
          catchError(error => of(ReservationActions.updateReservationFailure({ error })))
        )
      )
    )
  );

  updateReservationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReservationActions.updateReservationSuccess),
        tap(() => {
          this.toastr.success('Reservation updated successfully');
        })
      ),
    { dispatch: false }
  );

  cancelReservation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationActions.cancelReservation),
      switchMap(({ id }) =>
        this.reservationService.cancelReservation(id).pipe(
          map(reservation => ReservationActions.cancelReservationSuccess({ reservation })),
          catchError(error => of(ReservationActions.cancelReservationFailure({ error })))
        )
      )
    )
  );

  cancelReservationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReservationActions.cancelReservationSuccess),
        tap(() => {
          this.toastr.success('Reservation cancelled successfully');
        })
      ),
    { dispatch: false }
  );

  fulfillReservation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationActions.fulfillReservation),
      switchMap(({ id }) =>
        this.reservationService.fulfillReservation(id).pipe(
          map(reservation => ReservationActions.fulfillReservationSuccess({ reservation })),
          catchError(error => of(ReservationActions.fulfillReservationFailure({ error })))
        )
      )
    )
  );

  fulfillReservationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReservationActions.fulfillReservationSuccess),
        tap(() => {
          this.toastr.success('Reservation fulfilled successfully');
        })
      ),
    { dispatch: false }
  );

  deleteReservation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationActions.deleteReservation),
      switchMap(({ id }) =>
        this.reservationService.deleteReservation(id).pipe(
          map(() => ReservationActions.deleteReservationSuccess({ id })),
          catchError(error => of(ReservationActions.deleteReservationFailure({ error })))
        )
      )
    )
  );

  deleteReservationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReservationActions.deleteReservationSuccess),
        tap(() => {
          this.toastr.success('Reservation deleted successfully');
        })
      ),
    { dispatch: false }
  );

  handleError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ReservationActions.loadReservationsFailure,
          ReservationActions.loadReservationByIdFailure,
          ReservationActions.loadReservationByReservationIdFailure,
          ReservationActions.loadReservationsByUserIdFailure,
          ReservationActions.createReservationFailure,
          ReservationActions.updateReservationFailure,
          ReservationActions.cancelReservationFailure,
          ReservationActions.fulfillReservationFailure,
          ReservationActions.deleteReservationFailure
        ),
        tap(({ error }) => {
          const message = error?.error?.message || error?.message || 'An error occurred';
          this.toastr.error(message, 'Error');
        })
      ),
    { dispatch: false }
  );
}
