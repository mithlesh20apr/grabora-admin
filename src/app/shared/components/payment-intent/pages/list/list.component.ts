import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { PaymentIntent } from '../../../../../core/models/payment-intent.model';
import * as PaymentIntentActions from '../../../../../state/payment-intent/payment-intent.actions';
import * as PaymentIntentSelectors from '../../../../../state/payment-intent/payment-intent.selectors';

@Component({
  selector: 'app-payment-intent-list',
  standalone: true,
  templateUrl: './list.component.html',
  imports: [CommonModule, RouterModule, FormsModule]
})
export class PaymentIntentListComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private destroy$ = new Subject<void>();
  private searchSubject$ = new Subject<string>();

  paymentIntents$: Observable<PaymentIntent[]> = this.store.select(PaymentIntentSelectors.selectAllPaymentIntents);
  loading$: Observable<boolean> = this.store.select(PaymentIntentSelectors.selectPaymentIntentLoading);
  error$: Observable<any> = this.store.select(PaymentIntentSelectors.selectPaymentIntentError);
  total$: Observable<number> = this.store.select(PaymentIntentSelectors.selectPaymentIntentTotal);
  page$: Observable<number> = this.store.select(PaymentIntentSelectors.selectPaymentIntentPage);
  pages$: Observable<number> = this.store.select(PaymentIntentSelectors.selectPaymentIntentPages);

  currentPage = 1;
  limit = 10;
  selectedStatus = '';
  selectedProvider = '';
  selectedDateRange = '';
  searchTerm = '';

  ngOnInit(): void {
    this.loadPaymentIntents();
    this.setupSearch();
  }

  setupSearch(): void {
    this.searchSubject$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(searchTerm => {
        this.searchTerm = searchTerm;
        this.currentPage = 1;
        this.loadPaymentIntents();
      });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchSubject$.next(value);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadPaymentIntents(): void {
    this.store.dispatch(
      PaymentIntentActions.loadPaymentIntents({
        page: this.currentPage,
        limit: this.limit,
        status: this.selectedStatus ? this.selectedStatus : undefined,
        orderId: this.searchTerm ? this.searchTerm : undefined,
      })
    );
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadPaymentIntents();
  }

  onStatusFilter(status: string): void {
    this.selectedStatus = status;
    this.currentPage = 1;
    this.loadPaymentIntents();
  }

  onProviderFilter(provider: string): void {
    this.selectedProvider = provider;
    this.currentPage = 1;
    this.loadPaymentIntents();
  }

  onDateRangeFilter(dateRange: string): void {
    this.selectedDateRange = dateRange;
    this.currentPage = 1;
    this.loadPaymentIntents();
  }

  deletePaymentIntent(id: string): void {
    if (confirm('Are you sure you want to delete this payment intent?')) {
      this.store.dispatch(PaymentIntentActions.deletePaymentIntent({ id }));
    }
  }

  refundPayment(paymentIntentId: string): void {
    if (confirm('Are you sure you want to refund this payment?')) {
      this.store.dispatch(
        PaymentIntentActions.refundPayment({
          data: { paymentIntentId },
        })
      );
    }
  }

  initiatePayment(payment: PaymentIntent): void {
    if (payment.provider === 'razorpay' && payment.providerOrderId) {
      // Load Razorpay script and initiate payment
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        const options = {
          key: payment.meta?.razorpayKeyId || '', // Get from backend
          amount: payment.amount,
          currency: payment.currency,
          order_id: payment.providerOrderId,
          name: 'Your Store Name',
          description: `Payment for Order ${payment.orderId}`,
          handler: (response: any) => {
            // Verify payment
            this.store.dispatch(
              PaymentIntentActions.verifyPayment({
                data: {
                  paymentIntentId: payment._id!,
                  providerOrderId: response.razorpay_order_id,
                  providerPaymentId: response.razorpay_payment_id,
                  providerSignature: response.razorpay_signature,
                },
              })
            );
          },
          theme: {
            color: '#3B82F6',
          },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      };
      document.body.appendChild(script);
    }
  }

  capturePayment(paymentIntentId: string): void {
    if (confirm('Mark this COD payment as received?')) {
      this.store.dispatch(
        PaymentIntentActions.updatePaymentIntent({
          id: paymentIntentId,
          data: { status: 'captured' },
        })
      );
    }
  }

  viewDetails(paymentIntentId: string): void {
    this.store.dispatch(PaymentIntentActions.loadPaymentIntent({ id: paymentIntentId }));
    // Navigate to details page or show modal
  }

  getStatusClass(status: string): string {
    const statusClasses: Record<string, string> = {
      created: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      authorized: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      captured: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      refunded: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
    };
    return statusClasses[status] || 'bg-gray-100 text-gray-800';
  }

  formatAmount(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
    }).format(amount / 100);
  }

  formatDate(date: Date | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
