import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { OrderService } from '../../core/services/order.service';
import * as OrderActions from './order.actions';

@Injectable()
export class OrderEffects {
  private actions$ = inject(Actions);
  private orderService = inject(OrderService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  loadOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.loadOrders),
      switchMap(({ filters }) =>
        this.orderService.getAllOrders(filters).pipe(
          map((orders) => OrderActions.loadOrdersSuccess({ orders })),
          catchError((error) =>
            of(OrderActions.loadOrdersFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadOrderById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.loadOrderById),
      switchMap(({ id }) =>
        this.orderService.getOrderById(id).pipe(
          map((order) => OrderActions.loadOrderByIdSuccess({ order })),
          catchError((error) =>
            of(OrderActions.loadOrderByIdFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadOrdersByUserId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.createOrder),
      switchMap(({ orderData }) =>
        this.orderService.createOrder(orderData).pipe(
          map((response) => OrderActions.createOrderSuccess(response)),
          catchError((error) =>
            of(OrderActions.createOrderFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createOrderSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrderActions.createOrderSuccess),
        tap(({ order, razorpay }) => {
          this.toastr.success('Order created successfully!', 'Success');
          
          // If Razorpay data is present, initiate payment
          if (razorpay && razorpay.orderId) {
            this.initiateRazorpayPayment(order, razorpay);
          } else {
            // For COD or other payment methods, navigate to orders list
            this.router.navigate(['/dashboard/orders']);
          }
        })
      ),
    { dispatch: false }
  );

  private initiateRazorpayPayment(order: any, razorpay: any): void {
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      const options = {
        key: razorpay.key || '', // Razorpay key from backend
        amount: razorpay.amount, // Amount in paise
        currency: razorpay.currency || 'INR',
        order_id: razorpay.orderId, // Razorpay order ID
        name: 'Your Store Name',
        description: `Payment for Order ${order.orderId}`,
        image: '/assets/logo.png', // Your logo
        handler: (response: any) => {
          // Payment successful
          this.toastr.success('Payment completed successfully!', 'Success');
          // Verify payment on backend
          this.orderService.verifyPayment({
            orderId: order.orderId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }).subscribe({
            next: () => {
              this.router.navigate(['/dashboard/orders']);
            },
            error: () => {
              this.toastr.error('Payment verification failed', 'Error');
            }
          });
        },
        modal: {
          ondismiss: () => {
            this.toastr.warning('Payment cancelled', 'Warning');
            this.router.navigate(['/dashboard/orders']);
          }
        },
        theme: {
          color: '#3B82F6'
        }
      };
      
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    };
    script.onerror = () => {
      this.toastr.error('Failed to load payment gateway', 'Error');
      this.router.navigate(['/dashboard/orders']);
    };
    document.body.appendChild(script);
  }

  updateOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.updateOrder),
      switchMap(({ id, orderData }) =>
        this.orderService.updateOrder(id, orderData).pipe(
          map((order) => OrderActions.updateOrderSuccess({ order })),
          catchError((error) =>
            of(OrderActions.updateOrderFailure({ error: error.message }))
          )
        )
      )
    )
  );

  updateOrderSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrderActions.updateOrderSuccess),
        tap(() => {
          this.toastr.success('Order updated successfully!', 'Success');
        })
      ),
    { dispatch: false }
  );

  cancelOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.cancelOrder),
      switchMap(({ id }) =>
        this.orderService.cancelOrder(id).pipe(
          map(() => OrderActions.cancelOrderSuccess({ id })),
          catchError((error) =>
            of(OrderActions.cancelOrderFailure({ error: error.message }))
          )
        )
      )
    )
  );

  cancelOrderSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrderActions.cancelOrderSuccess),
        tap(() => {
          this.toastr.success('Order cancelled successfully!', 'Success');
        })
      ),
    { dispatch: false }
  );

  deleteOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.deleteOrder),
      switchMap(({ id }) =>
        this.orderService.deleteOrder(id).pipe(
          map(() => OrderActions.deleteOrderSuccess({ id })),
          catchError((error) =>
            of(OrderActions.deleteOrderFailure({ error: error.message }))
          )
        )
      )
    )
  );

  deleteOrderSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrderActions.deleteOrderSuccess),
        tap(() => {
          this.toastr.success('Order deleted successfully!', 'Success');
        })
      ),
    { dispatch: false }
  );

  errorHandler$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          OrderActions.loadOrdersFailure,
          OrderActions.loadOrderByIdFailure,
          OrderActions.createOrderFailure,
          OrderActions.updateOrderFailure,
          OrderActions.cancelOrderFailure,
          OrderActions.deleteOrderFailure
        ),
        tap(({ error }) => {
          this.toastr.error(error, 'Error');
        })
      ),
    { dispatch: false }
  );

  handleError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          OrderActions.loadOrdersFailure,
          OrderActions.loadOrderByIdFailure,
          OrderActions.createOrderFailure,
          OrderActions.updateOrderFailure,
          OrderActions.cancelOrderFailure,
          OrderActions.deleteOrderFailure
        ),
        tap(({ error }) => {
          this.toastr.error(error || 'An error occurred', 'Error');
        })
      ),
    { dispatch: false }
  );
}
