import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { 
  PaymentIntent, 
  CreatePaymentIntentRequest, 
  VerifyPaymentRequest, 
  RefundPaymentRequest,
  PaymentStatusResponse 
} from '../models/payment-intent.model';
import { environment } from '../../../environments/environment';

/**
 * PaymentIntentService - Manages standalone payment intents
 * 
 * NOTE: This service assumes a separate /api/v1/payment-intents endpoint exists.
 * 
 * If your backend creates PaymentIntents during order creation (as part of /api/v1/orders),
 * you should use the OrderService.createOrder() method with paymentProvider: 'razorpay'
 * instead of this service.
 * 
 * See PAYMENT_INTEGRATION_GUIDE.md for integration options.
 */
@Injectable({
  providedIn: 'root'
})
export class PaymentIntentService {
  private apiUrl = `${environment.apiUrl}payment-intents`;

  constructor(private http: HttpClient) {}

  /**
   * Create a new Razorpay order/payment intent
   * Backend will automatically set provider='razorpay' and currency='INR'
   * @param data - Contains orderId and amount (in paise: ₹1 = 100 paise)
   */
  createRazorpayOrder(data: CreatePaymentIntentRequest): Observable<PaymentIntent> {
    return this.http.post<PaymentIntent>(this.apiUrl, data);
  }

  /**
   * Get all payment intents with optional filters
   */
  getAllPaymentIntents(params?: {
    page?: number;
    limit?: number;
    status?: string;
    orderId?: string;
  }): Observable<{ paymentIntents: PaymentIntent[]; total: number; page: number; pages: number }> {
    let httpParams = new HttpParams();
    
    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.orderId) httpParams = httpParams.set('orderId', params.orderId);
    }

    return this.http.get<{ 
      data: PaymentIntent[]; 
      meta: { total: number; page: number; limit: number; pages: number } 
    }>(
      this.apiUrl,
      { params: httpParams }
    ).pipe(
      map(response => ({
        paymentIntents: response.data,
        total: response.meta.total,
        page: response.meta.page,
        pages: response.meta.pages
      }))
    );
  }

  /**
   * Get a specific payment intent by ID
   */
  getPaymentIntent(id: string): Observable<PaymentIntent> {
    return this.http.get<PaymentIntent>(`${this.apiUrl}/${id}`);
  }

  /**
   * Update a payment intent
   */
  updatePaymentIntent(id: string, data: Partial<PaymentIntent>): Observable<PaymentIntent> {
    return this.http.put<PaymentIntent>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Delete a payment intent
   */
  deletePaymentIntent(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  /**
   * Verify payment after successful payment from Razorpay
   */
  verifyPayment(data: VerifyPaymentRequest): Observable<{ 
    success: boolean; 
    message: string; 
    paymentIntent?: PaymentIntent 
  }> {
    return this.http.post<{ 
      success: boolean; 
      message: string; 
      paymentIntent?: PaymentIntent 
    }>(`${this.apiUrl}/verify`, data);
  }

  /**
   * Refund a payment
   */
  refundPayment(data: RefundPaymentRequest): Observable<{ 
    success: boolean; 
    message: string; 
    refund?: any 
  }> {
    return this.http.post<{ 
      success: boolean; 
      message: string; 
      refund?: any 
    }>(`${this.apiUrl}/refund`, data);
  }

  /**
   * Get payment status by order ID
   */
  getPaymentStatus(orderId: string): Observable<PaymentStatusResponse> {
    return this.http.get<PaymentStatusResponse>(`${this.apiUrl}/${orderId}/status`);
  }

  /**
   * Initialize Razorpay checkout
   */
  initializeRazorpayCheckout(
    paymentIntent: PaymentIntent,
    options: {
      name: string;
      description?: string;
      image?: string;
      prefill?: {
        name?: string;
        email?: string;
        contact?: string;
      };
      theme?: {
        color?: string;
      };
      onSuccess: (response: any) => void;
      onFailure: (error: any) => void;
    }
  ): void {
    const razorpayOptions = {
      key: this.getRazorpayKey(),
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      name: options.name,
      description: options.description || 'Payment',
      image: options.image,
      order_id: paymentIntent.providerOrderId,
      handler: (response: any) => {
        options.onSuccess(response);
      },
      prefill: options.prefill,
      theme: options.theme || { color: '#3B82F6' },
      modal: {
        ondismiss: () => {
          options.onFailure({ error: 'Payment cancelled by user' });
        }
      }
    };

    const razorpay = new (window as any).Razorpay(razorpayOptions);
    razorpay.open();
  }

  /**
   * Get Razorpay key from environment
   */
  private getRazorpayKey(): string {
    // Replace with your actual Razorpay key or fetch from config
    return 'rzp_test_YOUR_KEY_HERE';
  }

  /**
   * Load Razorpay script dynamically
   */
  loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }
}
