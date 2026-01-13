import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { PaymentIntent } from '../../core/models/payment-intent.model';
import * as PaymentIntentActions from './payment-intent.actions';

export interface PaymentIntentState extends EntityState<PaymentIntent> {
  loading: boolean;
  error: any;
  selectedPaymentIntentId: string | null;
  total: number;
  page: number;
  pages: number;
  currentPaymentStatus: any;
}

export const adapter: EntityAdapter<PaymentIntent> = createEntityAdapter<PaymentIntent>({
  selectId: (paymentIntent: PaymentIntent) => paymentIntent._id!,
});

export const initialState: PaymentIntentState = adapter.getInitialState({
  loading: false,
  error: null,
  selectedPaymentIntentId: null,
  total: 0,
  page: 1,
  pages: 1,
  currentPaymentStatus: null,
});

export const paymentIntentReducer = createReducer(
  initialState,

  // Load all payment intents
  on(PaymentIntentActions.loadPaymentIntents, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(PaymentIntentActions.loadPaymentIntentsSuccess, (state, { paymentIntents, total, page, pages }) => 
    adapter.setAll(paymentIntents, {
      ...state,
      loading: false,
      total,
      page,
      pages,
    })
  ),

  on(PaymentIntentActions.loadPaymentIntentsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load single payment intent
  on(PaymentIntentActions.loadPaymentIntent, (state, { id }) => ({
    ...state,
    loading: true,
    error: null,
    selectedPaymentIntentId: id,
  })),

  on(PaymentIntentActions.loadPaymentIntentSuccess, (state, { paymentIntent }) =>
    adapter.upsertOne(paymentIntent, {
      ...state,
      loading: false,
    })
  ),

  on(PaymentIntentActions.loadPaymentIntentFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Create Razorpay order
  on(PaymentIntentActions.createRazorpayOrder, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(PaymentIntentActions.createRazorpayOrderSuccess, (state, { paymentIntent }) =>
    adapter.addOne(paymentIntent, {
      ...state,
      loading: false,
    })
  ),

  on(PaymentIntentActions.createRazorpayOrderFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Update payment intent
  on(PaymentIntentActions.updatePaymentIntent, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(PaymentIntentActions.updatePaymentIntentSuccess, (state, { paymentIntent }) =>
    adapter.updateOne(
      { id: paymentIntent._id!, changes: paymentIntent },
      {
        ...state,
        loading: false,
      }
    )
  ),

  on(PaymentIntentActions.updatePaymentIntentFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Delete payment intent
  on(PaymentIntentActions.deletePaymentIntent, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(PaymentIntentActions.deletePaymentIntentSuccess, (state, { id }) =>
    adapter.removeOne(id, {
      ...state,
      loading: false,
    })
  ),

  on(PaymentIntentActions.deletePaymentIntentFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Verify payment
  on(PaymentIntentActions.verifyPayment, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(PaymentIntentActions.verifyPaymentSuccess, (state, { paymentIntent }) =>
    adapter.upsertOne(paymentIntent, {
      ...state,
      loading: false,
    })
  ),

  on(PaymentIntentActions.verifyPaymentFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Refund payment
  on(PaymentIntentActions.refundPayment, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(PaymentIntentActions.refundPaymentSuccess, (state) => ({
    ...state,
    loading: false,
  })),

  on(PaymentIntentActions.refundPaymentFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Get payment status
  on(PaymentIntentActions.getPaymentStatus, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(PaymentIntentActions.getPaymentStatusSuccess, (state, { status }) => ({
    ...state,
    loading: false,
    currentPaymentStatus: status,
  })),

  on(PaymentIntentActions.getPaymentStatusFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Clear error
  on(PaymentIntentActions.clearPaymentIntentError, (state) => ({
    ...state,
    error: null,
  }))
);
