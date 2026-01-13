import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { PaymentIntentService } from '../../core/services/payment-intent.service';
import * as PaymentIntentActions from './payment-intent.actions';

@Injectable()
export class PaymentIntentEffects {
  private actions$ = inject(Actions);
  private paymentIntentService = inject(PaymentIntentService);
  
  loadPaymentIntents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentIntentActions.loadPaymentIntents),
      switchMap(({ page, limit, status, orderId }) =>
        this.paymentIntentService.getAllPaymentIntents({ page, limit, status, orderId }).pipe(
          map((response) =>
            PaymentIntentActions.loadPaymentIntentsSuccess({
              paymentIntents: response.paymentIntents,
              total: response.total,
              page: response.page,
              pages: response.pages,
            })
          ),
          catchError((error) =>
            of(PaymentIntentActions.loadPaymentIntentsFailure({ error: error.error?.message || 'Failed to load payment intents' }))
          )
        )
      )
    )
  );

  loadPaymentIntent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentIntentActions.loadPaymentIntent),
      switchMap(({ id }) =>
        this.paymentIntentService.getPaymentIntent(id).pipe(
          map((paymentIntent) =>
            PaymentIntentActions.loadPaymentIntentSuccess({ paymentIntent })
          ),
          catchError((error) =>
            of(PaymentIntentActions.loadPaymentIntentFailure({ error: error.error?.message || 'Failed to load payment intent' }))
          )
        )
      )
    )
  );

  createRazorpayOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentIntentActions.createRazorpayOrder),
      switchMap(({ data }) =>
        this.paymentIntentService.createRazorpayOrder(data).pipe(
          map((paymentIntent) =>
            PaymentIntentActions.createRazorpayOrderSuccess({ paymentIntent })
          ),
          catchError((error) =>
            of(PaymentIntentActions.createRazorpayOrderFailure({ error: error.error?.message || 'Failed to create Razorpay order' }))
          )
        )
      )
    )
  );

  updatePaymentIntent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentIntentActions.updatePaymentIntent),
      switchMap(({ id, data }) =>
        this.paymentIntentService.updatePaymentIntent(id, data).pipe(
          map((paymentIntent) =>
            PaymentIntentActions.updatePaymentIntentSuccess({ paymentIntent })
          ),
          catchError((error) =>
            of(PaymentIntentActions.updatePaymentIntentFailure({ error: error.error?.message || 'Failed to update payment intent' }))
          )
        )
      )
    )
  );

  deletePaymentIntent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentIntentActions.deletePaymentIntent),
      switchMap(({ id }) =>
        this.paymentIntentService.deletePaymentIntent(id).pipe(
          map(() =>
            PaymentIntentActions.deletePaymentIntentSuccess({ id })
          ),
          catchError((error) =>
            of(PaymentIntentActions.deletePaymentIntentFailure({ error: error.error?.message || 'Failed to delete payment intent' }))
          )
        )
      )
    )
  );

  verifyPayment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentIntentActions.verifyPayment),
      switchMap(({ data }) =>
        this.paymentIntentService.verifyPayment(data).pipe(
          map((response) =>
            PaymentIntentActions.verifyPaymentSuccess({ paymentIntent: response.paymentIntent! })
          ),
          catchError((error) =>
            of(PaymentIntentActions.verifyPaymentFailure({ error: error.error?.message || 'Payment verification failed' }))
          )
        )
      )
    )
  );

  refundPayment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentIntentActions.refundPayment),
      switchMap(({ data }) =>
        this.paymentIntentService.refundPayment(data).pipe(
          map((response) =>
            PaymentIntentActions.refundPaymentSuccess({ 
              message: response.message, 
              refund: response.refund 
            })
          ),
          catchError((error) =>
            of(PaymentIntentActions.refundPaymentFailure({ error: error.error?.message || 'Refund failed' }))
          )
        )
      )
    )
  );

  getPaymentStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentIntentActions.getPaymentStatus),
      switchMap(({ orderId }) =>
        this.paymentIntentService.getPaymentStatus(orderId).pipe(
          map((status) =>
            PaymentIntentActions.getPaymentStatusSuccess({ status })
          ),
          catchError((error) =>
            of(PaymentIntentActions.getPaymentStatusFailure({ error: error.error?.message || 'Failed to get payment status' }))
          )
        )
      )
    )
  );
}
