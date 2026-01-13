import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface OrderTracking {
  _id?: string;
  orderId: string;
  userId: any;
  status: 'pending' | 'confirmed' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
  paymentProvider?: {
    provider: string;
    providerOrderId: string | null;
    providerPaymentId: string | null;
  };
  items: OrderItem[];
  subtotal?: number;
  discount?: number;
  shippingCharges?: number;
  totalAmount: number;
  currency: string;
  address?: Address;
  shippingAddress?: ShippingAddress;
  trackingNumber?: string;
  carrier?: string;
  estimatedDelivery?: Date;
  createdAt: Date;
  updatedAt: Date;
  statusHistory?: StatusHistory[];
  __v?: number;
}

export interface OrderItem {
  productId: any;
  variantId?: string;
  qty: number;
  quantity?: number;
  unitPrice: number;
  totalPrice: number;
  price?: number;
  title?: string;
  name?: string;
  image?: string;
}

export interface Address {
  label?: string;
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  phone: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface StatusHistory {
  status: string;
  timestamp: Date;
  note?: string;
  location?: string;
}

export interface OrderListResponse {
  data: OrderTracking[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface UpdateOrderStatusRequest {
  status: string;
  note?: string;
  location?: string;
  trackingNumber?: string;
  carrier?: string;
  estimatedDelivery?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderTrackingService {
  private apiUrl = `${environment.apiUrl}`;
  private adminUrl = `${environment.apiUrl}admin`;

  constructor(private http: HttpClient) {}

  /**
   * Get all orders with filtering and pagination
   */
  getOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
    paymentStatus?: string;
    search?: string;
    sort?: string;
  }): Observable<OrderListResponse> {
    let queryParams = `page=${params?.page || 1}&limit=${params?.limit || 20}`;
    
    if (params?.status) queryParams += `&status=${params.status}`;
    if (params?.paymentStatus) queryParams += `&paymentStatus=${params.paymentStatus}`;
    if (params?.search) queryParams += `&search=${params.search}`;
    if (params?.sort) queryParams += `&sort=${params.sort}`;

    return this.http.get<any>(`${this.apiUrl}orders?${queryParams}`)
      .pipe(
        map(response => {
          // Handle different response formats
          if (response.data && response.data.data) {
            // Format: { data: { data: [], meta: {} } }
            return response.data;
          } else if (response.data && Array.isArray(response.data)) {
            // Format: { data: [], meta: {} }
            return {
              data: response.data,
              meta: response.meta || { total: response.data.length, page: 1, limit: 20, pages: 1 }
            };
          } else {
            // Direct format: { data: [], meta: {} }
            return {
              data: response.data || [],
              meta: response.meta || { total: 0, page: 1, limit: 20, pages: 1 }
            };
          }
        })
      );
  }

  /**
   * Get orders in transit (packed + shipped + out_for_delivery)
   */
  getOrdersInTransit(params?: { page?: number; limit?: number }): Observable<OrderListResponse> {
    return this.getOrders({
      ...params,
      status: 'packed,shipped,out_for_delivery',
      sort: '-updatedAt'
    });
  }

  /**
   * Get single order details by ID
   */
  getOrderById(orderId: string): Observable<OrderTracking> {
    return this.http.get<{ data: OrderTracking }>(`${this.apiUrl}orders/${orderId}`)
      .pipe(map(response => response.data));
  }

  /**
   * Update order status (admin only)
   */
  updateOrderStatus(orderId: string, updateData: UpdateOrderStatusRequest): Observable<OrderTracking> {
    return this.http.patch<{ data: OrderTracking }>(
      `${this.adminUrl}/orders/${orderId}/status`,
      updateData
    ).pipe(map(response => response.data));
  }

  /**
   * Get order status history
   */
  getOrderStatusHistory(orderId: string): Observable<StatusHistory[]> {
    return this.http.get<{ data: StatusHistory[] }>(`${this.apiUrl}orders/${orderId}/history`)
      .pipe(map(response => response.data));
  }

  /**
   * Add tracking information to order
   */
  addTrackingInfo(orderId: string, trackingData: {
    trackingNumber: string;
    carrier: string;
    estimatedDelivery?: string;
  }): Observable<OrderTracking> {
    return this.http.patch<{ data: OrderTracking }>(
      `${this.adminUrl}/orders/${orderId}/tracking`,
      trackingData
    ).pipe(map(response => response.data));
  }

  /**
   * Bulk update order statuses
   */
  bulkUpdateStatus(orderIds: string[], status: string, note?: string): Observable<any> {
    return this.http.put<{ data: any }>(
      `${this.apiUrl}orders/bulk-update`,
      { orderIds, status, note }
    ).pipe(map(response => response.data));
  }

  /**
   * Get order statistics
   */
  getOrderStats(): Observable<{
    pending: number;
    confirmed: number;
    packed: number;
    shipped: number;
    out_for_delivery: number;
    delivered: number;
    cancelled: number;
    returned: number;
    inTransit: number;
  }> {
    return this.http.get<{ data: any }>(`${this.apiUrl}orders/stats`)
      .pipe(
        map(response => {
          const data = response.data;
          
          // Transform backend response to frontend format
          const stats: any = {
            pending: 0,
            confirmed: 0,
            packed: 0,
            shipped: 0,
            out_for_delivery: 0,
            delivered: 0,
            cancelled: 0,
            returned: 0,
            inTransit: 0
          };

          // Parse status statistics
          if (data.byStatus && Array.isArray(data.byStatus)) {
            data.byStatus.forEach((item: any) => {
              const status = item._id.toLowerCase();
              stats[status] = item.count || 0;
            });
          }

          // Calculate in-transit (packed + shipped + out_for_delivery)
          stats.inTransit = (stats.packed || 0) + (stats.shipped || 0) + (stats.out_for_delivery || 0);

          return stats;
        })
      );
  }
}
