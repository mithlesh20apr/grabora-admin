import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Refund {
  _id: string;
  provider: string;
  providerRefundId?: string;
  paymentIntentId?: string;
  orderId: string;
  providerPaymentId?: string;
  amount: number;
  currency: string;
  type: 'full' | 'partial';
  status: 'created' | 'processed' | 'failed';
  reason?: string;
  initiatedBy?: any;
  meta?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface RefundListResponse {
  data: Refund[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface CreateRefundRequest {
  orderId: string;
  amount: number;
  type: 'full' | 'partial';
  reason?: string;
  currency?: string;
}

export interface RefundStats {
  totalRefunds: number;
  totalAmount: number;
  avgRefundAmount: number;
  processed: {
    count: number;
    amount: number;
  };
  pending: {
    count: number;
    amount: number;
  };
  failed: {
    count: number;
    amount: number;
  };
  byStatus: any[];
  byType: any[];
}

@Injectable({
  providedIn: 'root'
})
export class RefundService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  /**
   * Get all refunds with filtering and pagination
   */
  getRefunds(params?: {
    page?: number;
    limit?: number;
    status?: string;
    orderId?: string;
    search?: string;
    sort?: string;
  }): Observable<RefundListResponse> {
    let queryParams = `page=${params?.page || 1}&limit=${params?.limit || 20}`;
    
    if (params?.status) queryParams += `&status=${params.status}`;
    if (params?.orderId) queryParams += `&orderId=${params.orderId}`;
    if (params?.search) queryParams += `&search=${params.search}`;
    if (params?.sort) queryParams += `&sort=${params.sort}`;

    return this.http.get<any>(`${this.apiUrl}refunds?${queryParams}`)
      .pipe(
        map(response => {
          if (response.data && response.data.data) {
            return response.data;
          } else if (response.data && Array.isArray(response.data)) {
            return {
              data: response.data,
              meta: response.meta || { total: response.data.length, page: 1, limit: 20, pages: 1 }
            };
          } else {
            return {
              data: response.data || [],
              meta: response.meta || { total: 0, page: 1, limit: 20, pages: 1 }
            };
          }
        })
      );
  }

  /**
   * Get single refund details by ID
   */
  getRefundById(refundId: string): Observable<Refund> {
    return this.http.get<{ data: Refund }>(`${this.apiUrl}refunds/${refundId}`)
      .pipe(map(response => response.data));
  }

  /**
   * Create a new refund
   */
  createRefund(refundData: CreateRefundRequest): Observable<Refund> {
    return this.http.post<{ data: Refund }>(`${this.apiUrl}refunds`, refundData)
      .pipe(map(response => response.data));
  }

  /**
   * Get refund statistics
   */
  getRefundStats(): Observable<RefundStats> {
    return this.http.get<{ data: RefundStats }>(`${this.apiUrl}refunds/stats`)
      .pipe(
        map(response => response.data),
        map(stats => {
          // Provide default values if API doesn't return stats
          return {
            totalRefunds: stats?.totalRefunds || 0,
            totalAmount: stats?.totalAmount || 0,
            avgRefundAmount: stats?.avgRefundAmount || 0,
            processed: stats?.processed || { count: 0, amount: 0 },
            pending: stats?.pending || { count: 0, amount: 0 },
            failed: stats?.failed || { count: 0, amount: 0 },
            byStatus: stats?.byStatus || [],
            byType: stats?.byType || []
          };
        })
      );
  }

  /**
   * Get refunds by order ID
   */
  getRefundsByOrderId(orderId: string): Observable<Refund[]> {
    return this.http.get<{ data: Refund[] }>(`${this.apiUrl}refunds?orderId=${orderId}`)
      .pipe(map(response => response.data || []));
  }
}
