import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ReservationState, selectAll, selectEntities } from './reservation.reducer';
import { Reservation } from '../../core/models/reservation.model';

export const selectReservationState = createFeatureSelector<ReservationState>('reservations');

export const selectAllReservations = createSelector(
  selectReservationState,
  selectAll
);

export const selectReservationEntities = createSelector(
  selectReservationState,
  selectEntities
);

export const selectReservationLoading = createSelector(
  selectReservationState,
  (state: ReservationState) => state.loading
);

export const selectReservationSuccess = createSelector(
  selectReservationState,
  (state: ReservationState) => state.success
);

export const selectReservationError = createSelector(
  selectReservationState,
  (state: ReservationState) => state.error
);

export const selectCurrentReservation = createSelector(
  selectReservationState,
  (state: ReservationState) => state.currentReservation
);

export const selectReservationById = (id: string) =>
  createSelector(selectReservationEntities, entities => entities[id]);

export const selectReservationByReservationId = (reservationId: string) =>
  createSelector(selectAllReservations, reservations =>
    reservations.find(r => r.reservationId === reservationId)
  );

export const selectReservationsByUserId = (userId: string) =>
  createSelector(selectAllReservations, reservations =>
    reservations.filter(r => r.userId === userId)
  );

export const selectReservationsByStatus = (status: string) =>
  createSelector(selectAllReservations, reservations =>
    reservations.filter(r => r.status === status)
  );

export const selectActiveReservations = createSelector(
  selectAllReservations,
  reservations => reservations.filter(r => r.status === 'reserved')
);

export const selectExpiredReservations = createSelector(
  selectAllReservations,
  reservations => {
    const now = new Date();
    return reservations.filter(r => 
      r.status === 'reserved' && new Date(r.expiresAt) < now
    );
  }
);

export const selectExpiringReservations = createSelector(
  selectAllReservations,
  reservations => {
    const now = new Date();
    const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    return reservations.filter(r => 
      r.status === 'reserved' && 
      new Date(r.expiresAt) > now && 
      new Date(r.expiresAt) < next24Hours
    );
  }
);

export const selectReservationTotalItems = (reservationId: string) =>
  createSelector(selectReservationByReservationId(reservationId), reservation =>
    reservation?.items.reduce((sum, item) => sum + item.qty, 0) || 0
  );

export const selectReservationTotalValue = (reservationId: string) =>
  createSelector(selectReservationByReservationId(reservationId), reservation =>
    reservation?.items.reduce((sum, item) => sum + (item.qty * item.unitPrice), 0) || 0
  );
