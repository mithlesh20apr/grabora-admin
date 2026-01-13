// ============================================
// ADMIN ORDER MONITORING SERVICE
// Order Monitoring API - Part 4
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import {
  AdminOrder,
  AdminOrderFilters,
  AdminUpdateOrderStatusRequest,
  NotifySellerRequest,
  AdminOrdersListResponse,
  DelayedOrdersResponse,
  SlaViolationsResponse,
  SellerOrderStatsResponse,
  AdminOrderStatusResponse,
  NotifySellerResponse,
  DelayedOrder,
  SlaViolation,
  SellerOrderStats,
  Pagination
} from '../models/admin-order.model';
import { ApiResponse } from '../models/seller.model';

@Injectable({
  providedIn: 'root'
})
export class AdminOrderService {
  private readonly apiUrl = `${environment.apiUrl}admin/orders`;

  constructor(private http: HttpClient) {}

  // ============================================
  // ORDER LISTING & RETRIEVAL
  // ============================================

  /**
   * Get all orders with filters
   * GET /admin/orders
   */
  getOrders(filters?: AdminOrderFilters): Observable<AdminOrdersListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.sellerId) params = params.set('sellerId', filters.sellerId);
      if (filters.status) params = params.set('status', filters.status);
      if (filters.delayed !== undefined) params = params.set('delayed', filters.delayed.toString());
      if (filters.startDate) params = params.set('startDate', filters.startDate);
      if (filters.endDate) params = params.set('endDate', filters.endDate);
      if (filters.search) params = params.set('search', filters.search);
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder.toString());
    }

    return this.http.get<AdminOrdersListResponse>(this.apiUrl, { params });
  }

  /**
   * Get order by ID
   * GET /admin/orders/:id
   */
  getOrderById(id: string): Observable<ApiResponse<{ order: AdminOrder }>> {
    return this.http.get<ApiResponse<{ order: AdminOrder }>>(`${this.apiUrl}/${id}`);
  }

  // ============================================
  // DELAYED ORDERS & SLA
  // ============================================

  /**
   * Get delayed orders
   * GET /admin/orders/delayed
   */
  getDelayedOrders(): Observable<DelayedOrdersResponse> {
    return this.http.get<DelayedOrdersResponse>(`${this.apiUrl}/delayed`);
  }

  /**
   * Get SLA violations
   * GET /admin/orders/sla-violations
   */
  getSlaViolations(): Observable<SlaViolationsResponse> {
    return this.http.get<SlaViolationsResponse>(`${this.apiUrl}/sla-violations`);
  }

  // ============================================
  // SELLER ORDER STATS
  // ============================================

  /**
   * Get seller order statistics
   * GET /admin/orders/seller/:sellerId/stats
   */
  getSellerOrderStats(sellerId: string): Observable<SellerOrderStatsResponse> {
    return this.http.get<SellerOrderStatsResponse>(`${this.apiUrl}/seller/${sellerId}/stats`);
  }

  // ============================================
  // ORDER ACTIONS
  // ============================================

  /**
   * Update order status
   * PUT /admin/orders/:id/status
   */
  updateOrderStatus(id: string, data: AdminUpdateOrderStatusRequest): Observable<AdminOrderStatusResponse> {
    return this.http.put<AdminOrderStatusResponse>(`${this.apiUrl}/${id}/status`, data);
  }

  /**
   * Notify seller about order
   * POST /admin/orders/:id/notify-seller
   */
  notifySeller(id: string, data: NotifySellerRequest): Observable<NotifySellerResponse> {
    return this.http.post<NotifySellerResponse>(`${this.apiUrl}/${id}/notify-seller`, data);
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  /**
   * Get orders list data only
   */
  getOrdersData(filters?: AdminOrderFilters): Observable<{ orders: AdminOrder[]; pagination: Pagination }> {
    return this.getOrders(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get order data only
   */
  getOrderData(id: string): Observable<AdminOrder> {
    return this.getOrderById(id).pipe(
      map(response => response.data.order)
    );
  }

  /**
   * Get delayed orders data only
   */
  getDelayedOrdersData(): Observable<DelayedOrder[]> {
    return this.getDelayedOrders().pipe(
      map(response => response.data.orders)
    );
  }

  /**
   * Get delayed orders count
   */
  getDelayedCount(): Observable<number> {
    return this.getDelayedOrders().pipe(
      map(response => response.data.pagination?.total || response.data.orders.length)
    );
  }

  /**
   * Get SLA violations data only
   */
  getSlaViolationsData(): Observable<SlaViolation[]> {
    return this.getSlaViolations().pipe(
      map(response => response.data.violations)
    );
  }

  /**
   * Get SLA violations count
   */
  getSlaViolationsCount(): Observable<number> {
    return this.getSlaViolations().pipe(
      map(response => response.data.summary.total)
    );
  }

  /**
   * Get seller stats data only
   */
  getSellerStatsData(sellerId: string): Observable<SellerOrderStats> {
    return this.getSellerOrderStats(sellerId).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get orders by seller
   */
  getOrdersBySeller(sellerId: string, page = 1, limit = 20): Observable<AdminOrdersListResponse> {
    return this.getOrders({ sellerId, page, limit });
  }

  /**
   * Get orders by status
   */
  getOrdersByStatus(status: AdminOrderFilters['status'], page = 1, limit = 20): Observable<AdminOrdersListResponse> {
    return this.getOrders({ status, page, limit });
  }

  /**
   * Get delayed orders only
   */
  getDelayedOrdersFiltered(page = 1, limit = 20): Observable<AdminOrdersListResponse> {
    return this.getOrders({ delayed: true, page, limit });
  }

  /**
   * Search orders by order number
   */
  searchOrders(query: string, page = 1, limit = 20): Observable<AdminOrdersListResponse> {
    return this.getOrders({ search: query, page, limit });
  }

  /**
   * Get orders within date range
   */
  getOrdersByDateRange(startDate: string, endDate: string, page = 1, limit = 20): Observable<AdminOrdersListResponse> {
    return this.getOrders({ startDate, endDate, page, limit });
  }

  /**
   * Mark order as shipped (admin override)
   */
  markAsShipped(id: string, reason?: string): Observable<AdminOrderStatusResponse> {
    return this.updateOrderStatus(id, { 
      status: 'shipped', 
      reason: reason || 'Admin override - manual dispatch confirmation' 
    });
  }

  /**
   * Mark order as delivered (admin override)
   */
  markAsDelivered(id: string, reason?: string): Observable<AdminOrderStatusResponse> {
    return this.updateOrderStatus(id, { 
      status: 'delivered', 
      reason: reason || 'Admin override - manual delivery confirmation' 
    });
  }

  /**
   * Cancel order (admin action)
   */
  cancelOrder(id: string, reason: string): Observable<AdminOrderStatusResponse> {
    return this.updateOrderStatus(id, { status: 'cancelled', reason });
  }

  /**
   * Send delay notification to seller
   */
  sendDelayNotification(orderId: string, orderNumber: string): Observable<NotifySellerResponse> {
    return this.notifySeller(orderId, {
      message: `Your order ${orderNumber} is delayed. Please dispatch immediately to avoid penalties.`
    });
  }

  /**
   * Send custom notification to seller
   */
  sendCustomNotification(orderId: string, message: string): Observable<NotifySellerResponse> {
    return this.notifySeller(orderId, { message });
  }
}
