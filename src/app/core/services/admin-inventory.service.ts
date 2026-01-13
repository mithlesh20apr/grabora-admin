// ============================================
// ADMIN INVENTORY SERVICE
// Admin Inventory Management APIs
// ============================================

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  AdminInventoryOverview,
  LowStockProduct,
  OutOfStockProduct,
  SellerInventoryResponse,
  InventoryPagination,
  LowStockFilterParams,
  OutOfStockFilterParams,
  SellerInventoryFilterParams
} from '../models/inventory.model';

interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

interface LowStockResponse {
  products: LowStockProduct[];
  pagination: InventoryPagination;
}

interface OutOfStockResponse {
  products: OutOfStockProduct[];
  pagination: InventoryPagination;
}

@Injectable({
  providedIn: 'root'
})
export class AdminInventoryService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}admin/products/inventory`;

  /**
   * Get inventory overview with stats, top low stock, and recent out of stock
   * GET /admin/products/inventory/overview
   */
  getInventoryOverview(): Observable<AdminInventoryOverview> {
    return this.http.get<ApiResponse<AdminInventoryOverview>>(`${this.apiUrl}/overview`).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get low stock products with pagination
   * GET /admin/products/inventory/low-stock
   */
  getLowStockProducts(params?: LowStockFilterParams): Observable<LowStockResponse> {
    let httpParams = new HttpParams();
    
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }
    if (params?.sellerId) {
      httpParams = httpParams.set('sellerId', params.sellerId);
    }

    return this.http.get<ApiResponse<LowStockResponse>>(`${this.apiUrl}/low-stock`, { params: httpParams }).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get out of stock products with pagination
   * GET /admin/products/inventory/out-of-stock
   */
  getOutOfStockProducts(params?: OutOfStockFilterParams): Observable<OutOfStockResponse> {
    let httpParams = new HttpParams();
    
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    return this.http.get<ApiResponse<OutOfStockResponse>>(`${this.apiUrl}/out-of-stock`, { params: httpParams }).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get seller inventory with stats and products
   * GET /admin/products/inventory/seller/:sellerId
   */
  getSellerInventory(sellerId: string, params?: SellerInventoryFilterParams): Observable<SellerInventoryResponse> {
    let httpParams = new HttpParams();
    
    if (params?.lowStock !== undefined) {
      httpParams = httpParams.set('lowStock', params.lowStock.toString());
    }
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    return this.http.get<ApiResponse<SellerInventoryResponse>>(`${this.apiUrl}/seller/${sellerId}`, { params: httpParams }).pipe(
      map(response => response.data)
    );
  }
}
