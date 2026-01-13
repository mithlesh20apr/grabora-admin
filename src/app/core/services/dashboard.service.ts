import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface DashboardSummary {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  totalRefunds: number;
  newUsers: Array<{ _id: string; count: number }>;
}

export interface TopProduct {
  _id: string;
  totalSold: number;
  revenue: number;
}

export interface UserListResponse {
  data: any[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = `${environment.apiUrl}admin`;

  constructor(private http: HttpClient) {}

  /**
   * Get dashboard summary (total users, orders, revenue, refunds, new users)
   */
  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<{ data: DashboardSummary }>(`${this.apiUrl}/dashboard/summary`)
      .pipe(map(response => response.data));
  }

  /**
   * Get top selling products
   */
  getTopProducts(): Observable<TopProduct[]> {
    return this.http.get<{ data: TopProduct[] }>(`${this.apiUrl}/dashboard/top-products`)
      .pipe(map(response => response.data));
  }

  /**
   * Get users list with pagination
   */
  getUsers(page: number = 1, limit: number = 20): Observable<UserListResponse> {
    return this.http.get<{ data: UserListResponse }>(`${this.apiUrl}/users?page=${page}&limit=${limit}`)
      .pipe(map(response => response.data));
  }

  /**
   * Update order status (admin only)
   */
  updateOrderStatus(orderId: string, status: string): Observable<any> {
    return this.http.patch<{ data: any }>(
      `${this.apiUrl}/orders/${orderId}/status`,
      { status }
    ).pipe(map(response => response.data));
  }

  /**
   * Get recent orders for dashboard
   */
  getRecentOrders(limit: number = 10): Observable<any[]> {
    return this.http.get<{ data: any[] }>(`${environment.apiUrl}orders?limit=${limit}&sort=-createdAt`)
      .pipe(
        map(response => {
          return response.data || [];
        })
      );
  }
}
