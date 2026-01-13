import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { 
  Order, 
  OrderCreateDto, 
  OrderUpdateDto, 
  OrderStatusUpdateDto, 
  OrderPaymentUpdateDto, 
  OrderFilters 
} from '../models/order.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = `${environment.apiUrl}orders`;

  constructor(private http: HttpClient) {}

  /**
   * Create order with optional Razorpay payment
   * Backend creates PaymentIntent automatically when paymentProvider is 'razorpay'
   */
  createOrder(orderData: OrderCreateDto): Observable<{ order: Order; razorpay?: any }> {
    return this.http.post<{ data: { order: Order; razorpay?: any } }>(this.apiUrl, orderData)
      .pipe(map(response => response.data));
  }

  /**
   * Verify Razorpay payment after successful payment
   */
  verifyPayment(paymentData: {
    orderId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/verify-payment`,
      paymentData
    );
  }

  getAllOrders(filters?: OrderFilters): Observable<Order[]> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.userId) params = params.set('userId', filters.userId);
      if (filters.status) params = params.set('status', filters.status);
      if (filters.paymentStatus) params = params.set('paymentStatus', filters.paymentStatus);
      if (filters.createdAfter) params = params.set('createdAfter', filters.createdAfter);
      if (filters.createdBefore) params = params.set('createdBefore', filters.createdBefore);
    }

    return this.http.get<{ data: Order[] }>(this.apiUrl, { params })
      .pipe(map(response => response.data));
  }

  getOrderById(orderId: string): Observable<Order> {
    return this.http.get<{ success: boolean; data: Order; message?: string }>(`${this.apiUrl}/${orderId}`)
      .pipe(
        map(response => {
          if (!response.success || !response.data) {
            throw new Error(response.message || 'Failed to retrieve order');
          }
          return response.data;
        })
      );
  }

  updateOrder(orderId: string, orderData: OrderUpdateDto): Observable<Order> {
    return this.http.put<{ data: Order }>(`${this.apiUrl}/${orderId}`, orderData)
      .pipe(map(response => response.data));
  }

  cancelOrder(orderId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${orderId}`);
  }

  deleteOrder(orderId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${environment.apiUrl}admin/orders/${orderId}`);
  }
}
