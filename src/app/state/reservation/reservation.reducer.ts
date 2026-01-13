import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Reservation } from '../../core/models/reservation.model';
import * as ReservationActions from './reservation.actions';

export interface ReservationState extends EntityState<Reservation> {
  selectedReservationId: string | null;
  currentReservation: Reservation | null;
  loading: boolean;
  success: boolean;
  error: any;
}

export const adapter: EntityAdapter<Reservation> = createEntityAdapter<Reservation>({
  selectId: (reservation: Reservation) => reservation._id || reservation.reservationId
});

export const initialState: ReservationState = adapter.getInitialState({
  selectedReservationId: null,
  currentReservation: null,
  loading: false,
  success: false,
  error: null
});

export const reservationReducer = createReducer(
  initialState,

  // Load Reservations
  on(ReservationActions.loadReservations, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ReservationActions.loadReservationsSuccess, (state, { reservations }) =>
    adapter.setAll(reservations, {
      ...state,
      loading: false,
      success: true
    })
  ),
  on(ReservationActions.loadReservationsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Load Reservation by ID
  on(ReservationActions.loadReservationById, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ReservationActions.loadReservationByIdSuccess, (state, { reservation }) =>
    adapter.upsertOne(reservation, {
      ...state,
      currentReservation: reservation,
      selectedReservationId: reservation._id || reservation.reservationId,
      loading: false,
      success: true
    })
  ),
  on(ReservationActions.loadReservationByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Load Reservation by Reservation ID
  on(ReservationActions.loadReservationByReservationId, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ReservationActions.loadReservationByReservationIdSuccess, (state, { reservation }) =>
    adapter.upsertOne(reservation, {
      ...state,
      currentReservation: reservation,
      selectedReservationId: reservation._id || reservation.reservationId,
      loading: false,
      success: true
    })
  ),
  on(ReservationActions.loadReservationByReservationIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Load Reservations by User ID
  on(ReservationActions.loadReservationsByUserId, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ReservationActions.loadReservationsByUserIdSuccess, (state, { reservations }) =>
    adapter.setAll(reservations, {
      ...state,
      loading: false,
      success: true
    })
  ),
  on(ReservationActions.loadReservationsByUserIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Create Reservation
  on(ReservationActions.createReservation, (state) => ({
    ...state,
    loading: true,
    error: null,
    success: false
  })),
  on(ReservationActions.createReservationSuccess, (state, { reservation }) =>
    adapter.addOne(reservation, {
      ...state,
      loading: false,
      success: true
    })
  ),
  on(ReservationActions.createReservationFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Update Reservation
  on(ReservationActions.updateReservation, (state) => ({
    ...state,
    loading: true,
    error: null,
    success: false
  })),
  on(ReservationActions.updateReservationSuccess, (state, { reservation }) =>
    adapter.updateOne(
      {
        id: reservation._id || reservation.reservationId,
        changes: reservation
      },
      {
        ...state,
        currentReservation: reservation,
        loading: false,
        success: true
      }
    )
  ),
  on(ReservationActions.updateReservationFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Cancel Reservation
  on(ReservationActions.cancelReservation, (state) => ({
    ...state,
    loading: true,
    error: null,
    success: false
  })),
  on(ReservationActions.cancelReservationSuccess, (state, { reservation }) =>
    adapter.updateOne(
      {
        id: reservation._id || reservation.reservationId,
        changes: reservation
      },
      {
        ...state,
        currentReservation: reservation,
        loading: false,
        success: true
      }
    )
  ),
  on(ReservationActions.cancelReservationFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Fulfill Reservation
  on(ReservationActions.fulfillReservation, (state) => ({
    ...state,
    loading: true,
    error: null,
    success: false
  })),
  on(ReservationActions.fulfillReservationSuccess, (state, { reservation }) =>
    adapter.updateOne(
      {
        id: reservation._id || reservation.reservationId,
        changes: reservation
      },
      {
        ...state,
        currentReservation: reservation,
        loading: false,
        success: true
      }
    )
  ),
  on(ReservationActions.fulfillReservationFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Delete Reservation
  on(ReservationActions.deleteReservation, (state) => ({
    ...state,
    loading: true,
    error: null,
    success: false
  })),
  on(ReservationActions.deleteReservationSuccess, (state, { id }) =>
    adapter.removeOne(id, {
      ...state,
      loading: false,
      success: true
    })
  ),
  on(ReservationActions.deleteReservationFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  }))
);

export const {
  selectIds,
  selectEntities,
  selectAll,
  selectTotal
} = adapter.getSelectors();
