import { createAction, props } from '@ngrx/store';
import { Reservation, ReservationCreateDto, ReservationUpdateDto, ReservationFilters } from '../../core/models/reservation.model';

// Load Reservations
export const loadReservations = createAction(
  '[Reservation] Load Reservations',
  props<{ filters?: ReservationFilters }>()
);
export const loadReservationsSuccess = createAction(
  '[Reservation] Load Reservations Success',
  props<{ reservations: Reservation[] }>()
);
export const loadReservationsFailure = createAction(
  '[Reservation] Load Reservations Failure',
  props<{ error: any }>()
);

// Load Reservation by ID
export const loadReservationById = createAction(
  '[Reservation] Load Reservation By ID',
  props<{ id: string }>()
);
export const loadReservationByIdSuccess = createAction(
  '[Reservation] Load Reservation By ID Success',
  props<{ reservation: Reservation }>()
);
export const loadReservationByIdFailure = createAction(
  '[Reservation] Load Reservation By ID Failure',
  props<{ error: any }>()
);

// Load Reservation by Reservation ID
export const loadReservationByReservationId = createAction(
  '[Reservation] Load Reservation By Reservation ID',
  props<{ reservationId: string }>()
);
export const loadReservationByReservationIdSuccess = createAction(
  '[Reservation] Load Reservation By Reservation ID Success',
  props<{ reservation: Reservation }>()
);
export const loadReservationByReservationIdFailure = createAction(
  '[Reservation] Load Reservation By Reservation ID Failure',
  props<{ error: any }>()
);

// Load Reservations by User ID
export const loadReservationsByUserId = createAction(
  '[Reservation] Load Reservations By User ID',
  props<{ userId: string }>()
);
export const loadReservationsByUserIdSuccess = createAction(
  '[Reservation] Load Reservations By User ID Success',
  props<{ reservations: Reservation[] }>()
);
export const loadReservationsByUserIdFailure = createAction(
  '[Reservation] Load Reservations By User ID Failure',
  props<{ error: any }>()
);

// Create Reservation
export const createReservation = createAction(
  '[Reservation] Create Reservation',
  props<{ reservation: ReservationCreateDto }>()
);
export const createReservationSuccess = createAction(
  '[Reservation] Create Reservation Success',
  props<{ reservation: Reservation }>()
);
export const createReservationFailure = createAction(
  '[Reservation] Create Reservation Failure',
  props<{ error: any }>()
);

// Update Reservation
export const updateReservation = createAction(
  '[Reservation] Update Reservation',
  props<{ id: string; reservation: ReservationUpdateDto }>()
);
export const updateReservationSuccess = createAction(
  '[Reservation] Update Reservation Success',
  props<{ reservation: Reservation }>()
);
export const updateReservationFailure = createAction(
  '[Reservation] Update Reservation Failure',
  props<{ error: any }>()
);

// Cancel Reservation
export const cancelReservation = createAction(
  '[Reservation] Cancel Reservation',
  props<{ id: string }>()
);
export const cancelReservationSuccess = createAction(
  '[Reservation] Cancel Reservation Success',
  props<{ reservation: Reservation }>()
);
export const cancelReservationFailure = createAction(
  '[Reservation] Cancel Reservation Failure',
  props<{ error: any }>()
);

// Fulfill Reservation
export const fulfillReservation = createAction(
  '[Reservation] Fulfill Reservation',
  props<{ id: string }>()
);
export const fulfillReservationSuccess = createAction(
  '[Reservation] Fulfill Reservation Success',
  props<{ reservation: Reservation }>()
);
export const fulfillReservationFailure = createAction(
  '[Reservation] Fulfill Reservation Failure',
  props<{ error: any }>()
);

// Delete Reservation
export const deleteReservation = createAction(
  '[Reservation] Delete Reservation',
  props<{ id: string }>()
);
export const deleteReservationSuccess = createAction(
  '[Reservation] Delete Reservation Success',
  props<{ id: string }>()
);
export const deleteReservationFailure = createAction(
  '[Reservation] Delete Reservation Failure',
  props<{ error: any }>()
);
