import { createAction, props } from '@ngrx/store';
import { 
  PaymentIntent, 
  CreatePaymentIntentRequest, 
  VerifyPaymentRequest, 
  RefundPaymentRequest,
  PaymentStatusResponse 
} from '../../core/models/payment-intent.model';

// Load all payment intents
export const loadPaymentIntents = createAction(
  '[PaymentIntent] Load Payment Intents',
  props<{ 
    page?: number; 
    limit?: number; 
    status?: string; 
    orderId?: string; 
  }>()
);

export const loadPaymentIntentsSuccess = createAction(
  '[PaymentIntent] Load Payment Intents Success',
  props<{ 
    paymentIntents: PaymentIntent[]; 
    total: number; 
    page: number; 
    pages: number; 
  }>()
);

export const loadPaymentIntentsFailure = createAction(
  '[PaymentIntent] Load Payment Intents Failure',
  props<{ error: any }>()
);

// Load single payment intent
export const loadPaymentIntent = createAction(
  '[PaymentIntent] Load Payment Intent',
  props<{ id: string }>()
);

export const loadPaymentIntentSuccess = createAction(
  '[PaymentIntent] Load Payment Intent Success',
  props<{ paymentIntent: PaymentIntent }>()
);

export const loadPaymentIntentFailure = createAction(
  '[PaymentIntent] Load Payment Intent Failure',
  props<{ error: any }>()
);

// Create Razorpay order
export const createRazorpayOrder = createAction(
  '[PaymentIntent] Create Razorpay Order',
  props<{ data: CreatePaymentIntentRequest }>()
);

export const createRazorpayOrderSuccess = createAction(
  '[PaymentIntent] Create Razorpay Order Success',
  props<{ paymentIntent: PaymentIntent }>()
);

export const createRazorpayOrderFailure = createAction(
  '[PaymentIntent] Create Razorpay Order Failure',
  props<{ error: any }>()
);

// Update payment intent
export const updatePaymentIntent = createAction(
  '[PaymentIntent] Update Payment Intent',
  props<{ id: string; data: Partial<PaymentIntent> }>()
);

export const updatePaymentIntentSuccess = createAction(
  '[PaymentIntent] Update Payment Intent Success',
  props<{ paymentIntent: PaymentIntent }>()
);

export const updatePaymentIntentFailure = createAction(
  '[PaymentIntent] Update Payment Intent Failure',
  props<{ error: any }>()
);

// Delete payment intent
export const deletePaymentIntent = createAction(
  '[PaymentIntent] Delete Payment Intent',
  props<{ id: string }>()
);

export const deletePaymentIntentSuccess = createAction(
  '[PaymentIntent] Delete Payment Intent Success',
  props<{ id: string }>()
);

export const deletePaymentIntentFailure = createAction(
  '[PaymentIntent] Delete Payment Intent Failure',
  props<{ error: any }>()
);

// Verify payment
export const verifyPayment = createAction(
  '[PaymentIntent] Verify Payment',
  props<{ data: VerifyPaymentRequest }>()
);

export const verifyPaymentSuccess = createAction(
  '[PaymentIntent] Verify Payment Success',
  props<{ paymentIntent: PaymentIntent }>()
);

export const verifyPaymentFailure = createAction(
  '[PaymentIntent] Verify Payment Failure',
  props<{ error: any }>()
);

// Refund payment
export const refundPayment = createAction(
  '[PaymentIntent] Refund Payment',
  props<{ data: RefundPaymentRequest }>()
);

export const refundPaymentSuccess = createAction(
  '[PaymentIntent] Refund Payment Success',
  props<{ message: string; refund: any }>()
);

export const refundPaymentFailure = createAction(
  '[PaymentIntent] Refund Payment Failure',
  props<{ error: any }>()
);

// Get payment status
export const getPaymentStatus = createAction(
  '[PaymentIntent] Get Payment Status',
  props<{ orderId: string }>()
);

export const getPaymentStatusSuccess = createAction(
  '[PaymentIntent] Get Payment Status Success',
  props<{ status: PaymentStatusResponse }>()
);

export const getPaymentStatusFailure = createAction(
  '[PaymentIntent] Get Payment Status Failure',
  props<{ error: any }>()
);

// Clear errors
export const clearPaymentIntentError = createAction(
  '[PaymentIntent] Clear Error'
);
