import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { PaymentIntentService } from '../../../../../core/services/payment-intent.service';
import { PaymentIntent } from '../../../../../core/models/payment-intent.model';
import * as PaymentIntentActions from '../../../../../state/payment-intent/payment-intent.actions';

@Component({
  selector: 'app-payment-checkout',
  standalone: true,
  templateUrl: './checkout.component.html',
  imports: [CommonModule]
})
export class PaymentCheckoutComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private paymentService = inject(PaymentIntentService);

  orderId: string = '';
  amount: number = 0; // Amount in paise (₹1 = 100 paise) as per Razorpay requirements
  currency: string = 'INR';
  loading: boolean = false;
  error: string = '';

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.orderId = params['orderId'] || '';
      // Amount should be passed in paise from the calling component
      this.amount = parseFloat(params['amount']) || 0;
      this.currency = params['currency'] || 'INR';
    });
  }

  async initiatePayment(): Promise<void> {
    if (!this.orderId || !this.amount) {
      this.error = 'Invalid payment details';
      return;
    }

    this.loading = true;
    this.error = '';

    try {
      // Load Razorpay script
      const scriptLoaded = await this.paymentService.loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Failed to load Razorpay SDK');
      }

      // Create Razorpay order
      // Backend expects only orderId and amount (in paise)
      // Provider will be automatically set to "razorpay" and currency to "INR"
      this.store.dispatch(
        PaymentIntentActions.createRazorpayOrder({
          data: {
            orderId: this.orderId,
            amount: this.amount, // Amount should be in paise (₹1 = 100 paise)
          },
        })
      );

      // Subscribe to payment intent creation
      const paymentIntentSub = this.store
        .select((state: any) => state.paymentIntent)
        .subscribe((state) => {
          if (state.loading) return;

          if (state.error) {
            this.error = state.error;
            this.loading = false;
            return;
          }

          // Get the latest payment intent
          const paymentIntents = Object.values(state.entities) as PaymentIntent[];
          const latestPaymentIntent = paymentIntents.find(
            (pi) => pi.orderId === this.orderId
          );

          if (latestPaymentIntent && latestPaymentIntent.providerOrderId) {
            // Initialize Razorpay checkout
            this.paymentService.initializeRazorpayCheckout(
              latestPaymentIntent,
              {
                name: 'Your Store Name',
                description: `Payment for order ${this.orderId}`,
                prefill: {
                  email: 'customer@example.com',
                  contact: '9999999999',
                },
                onSuccess: (response) => {
                  this.handlePaymentSuccess(response);
                },
                onFailure: (error) => {
                  this.handlePaymentFailure(error);
                },
              }
            );

            this.loading = false;
            paymentIntentSub.unsubscribe();
          }
        });
    } catch (error: any) {
      this.error = error.message || 'Payment initialization failed';
      this.loading = false;
    }
  }

  private handlePaymentSuccess(response: any): void {
    // Verify payment
    this.store.dispatch(
      PaymentIntentActions.verifyPayment({
        data: {
          providerOrderId: response.razorpay_order_id,
          providerPaymentId: response.razorpay_payment_id,
          providerSignature: response.razorpay_signature,
        },
      })
    );

    // Redirect to success page
    this.router.navigate(['/payment/success'], {
      queryParams: { orderId: this.orderId },
    });
  }

  private handlePaymentFailure(error: any): void {
    this.error = error.error || 'Payment failed. Please try again.';
    this.loading = false;
  }

  formatAmount(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
    }).format(amount / 100);
  }
}
