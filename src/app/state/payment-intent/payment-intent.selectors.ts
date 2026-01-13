import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PaymentIntentState, adapter } from './payment-intent.reducer';

export const selectPaymentIntentState = createFeatureSelector<PaymentIntentState>('paymentIntent');

const { selectAll, selectEntities, selectIds } = adapter.getSelectors();

export const selectAllPaymentIntents = createSelector(
  selectPaymentIntentState,
  selectAll
);

export const selectPaymentIntentEntities = createSelector(
  selectPaymentIntentState,
  selectEntities
);

export const selectPaymentIntentIds = createSelector(
  selectPaymentIntentState,
  selectIds
);

export const selectPaymentIntentLoading = createSelector(
  selectPaymentIntentState,
  (state) => state.loading
);

export const selectPaymentIntentError = createSelector(
  selectPaymentIntentState,
  (state) => state.error
);

export const selectPaymentIntentTotal = createSelector(
  selectPaymentIntentState,
  (state) => state.total
);

export const selectPaymentIntentPage = createSelector(
  selectPaymentIntentState,
  (state) => state.page
);

export const selectPaymentIntentPages = createSelector(
  selectPaymentIntentState,
  (state) => state.pages
);

export const selectCurrentPaymentStatus = createSelector(
  selectPaymentIntentState,
  (state) => state.currentPaymentStatus
);

export const selectSelectedPaymentIntentId = createSelector(
  selectPaymentIntentState,
  (state) => state.selectedPaymentIntentId
);

export const selectSelectedPaymentIntent = createSelector(
  selectPaymentIntentEntities,
  selectSelectedPaymentIntentId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectPaymentIntentsByStatus = (status: string) =>
  createSelector(selectAllPaymentIntents, (paymentIntents) =>
    paymentIntents.filter((pi) => pi.status === status)
  );

export const selectPaymentIntentsByOrderId = (orderId: string) =>
  createSelector(selectAllPaymentIntents, (paymentIntents) =>
    paymentIntents.filter((pi) => pi.orderId === orderId)
  );
