// ============================================
// ADMIN PRODUCT MODERATION SERVICE
// Product Moderation API - Part 3
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import {
  AdminProduct,
  AdminProductSummary,
  AdminProductFilters,
  ApproveProductRequest,
  RejectProductRequest,
  FlagProductRequest,
  BulkApproveRequest,
  AdminProductsListResponse,
  PendingProductsResponse,
  AdminProductDetailResponse,
  ApproveProductResponse,
  RejectProductResponse,
  FlagProductResponse,
  BulkApproveResponse,
  PriceAnomaliesResponse,
  ProductStatsResponse,
  PriceAnomaly,
  ProductStats,
  BulkOperationResult,
  Pagination
} from '../models/product-moderation.model';
import { ApiResponse } from '../models/seller.model';

@Injectable({
  providedIn: 'root'
})
export class AdminProductService {
  private readonly apiUrl = `${environment.apiUrl}admin/products`;

  constructor(private http: HttpClient) {}

  // ============================================
  // PRODUCT LISTING & RETRIEVAL
  // ============================================

  /**
   * Get all products with filters
   * GET /admin/products
   */
  getProducts(filters?: AdminProductFilters): Observable<AdminProductsListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.sellerId) params = params.set('sellerId', filters.sellerId);
      if (filters.status) params = params.set('status', filters.status);
      if (filters.moderationStatus) params = params.set('moderationStatus', filters.moderationStatus);
      if (filters.search) params = params.set('search', filters.search);
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder.toString());
      if (filters.isFlagged !== undefined) params = params.set('isFlagged', filters.isFlagged.toString());
    }

    return this.http.get<AdminProductsListResponse>(this.apiUrl, { params });
  }

  /**
   * Get pending products for moderation
   * GET /admin/products/pending
   */
  getPendingProducts(): Observable<PendingProductsResponse> {
    return this.http.get<PendingProductsResponse>(`${this.apiUrl}/pending`);
  }

  /**
   * Get product by ID
   * GET /admin/products/:id
   */
  getProductById(id: string): Observable<AdminProductDetailResponse> {
    return this.http.get<AdminProductDetailResponse>(`${this.apiUrl}/${id}`);
  }

  // ============================================
  // MODERATION ACTIONS
  // ============================================

  /**
   * Approve product
   * PUT /admin/products/:id/approve
   */
  approveProduct(id: string, data: ApproveProductRequest): Observable<ApproveProductResponse> {
    return this.http.put<ApproveProductResponse>(`${this.apiUrl}/${id}/approve`, data);
  }

  /**
   * Reject product
   * PUT /admin/products/:id/reject
   */
  rejectProduct(id: string, data: RejectProductRequest): Observable<RejectProductResponse> {
    return this.http.put<RejectProductResponse>(`${this.apiUrl}/${id}/reject`, data);
  }

  /**
   * Flag product
   * PUT /admin/products/:id/flag
   */
  flagProduct(id: string, data: FlagProductRequest): Observable<FlagProductResponse> {
    return this.http.put<FlagProductResponse>(`${this.apiUrl}/${id}/flag`, data);
  }

  /**
   * Unflag product (approve after flagging)
   * PUT /admin/products/:id/approve
   */
  unflagProduct(id: string, remarks?: string): Observable<ApproveProductResponse> {
    return this.approveProduct(id, { remarks: remarks || 'Product unflagged and approved' });
  }

  // ============================================
  // BULK OPERATIONS
  // ============================================

  /**
   * Bulk approve products
   * POST /admin/products/bulk-approve
   */
  bulkApproveProducts(data: BulkApproveRequest): Observable<BulkApproveResponse> {
    return this.http.post<BulkApproveResponse>(`${this.apiUrl}/bulk-approve`, data);
  }

  // ============================================
  // PRICE ANOMALIES
  // ============================================

  /**
   * Get products with price anomalies
   * GET /admin/products/price-anomalies
   */
  getPriceAnomalies(): Observable<PriceAnomaliesResponse> {
    return this.http.get<PriceAnomaliesResponse>(`${this.apiUrl}/price-anomalies`);
  }

  // ============================================
  // STATISTICS
  // ============================================

  /**
   * Get product statistics
   * GET /admin/products/stats
   */
  getProductStats(): Observable<ProductStatsResponse> {
    return this.http.get<ProductStatsResponse>(`${this.apiUrl}/stats`);
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  /**
   * Get products list data only
   */
  getProductsData(filters?: AdminProductFilters): Observable<{ products: AdminProductSummary[]; pagination: Pagination }> {
    return this.getProducts(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get product data only
   */
  getProductData(id: string): Observable<AdminProduct> {
    return this.getProductById(id).pipe(
      map(response => response.data.product)
    );
  }

  /**
   * Get pending products count
   */
  getPendingCount(): Observable<number> {
    return this.getPendingProducts().pipe(
      map(response => response.data.total)
    );
  }

  /**
   * Quick approve product
   */
  quickApproveProduct(id: string): Observable<ApproveProductResponse> {
    return this.approveProduct(id, { remarks: 'Quick approval by admin' });
  }

  /**
   * Get products by seller
   */
  getProductsBySeller(sellerId: string, page = 1, limit = 20): Observable<AdminProductsListResponse> {
    return this.getProducts({ sellerId, page, limit });
  }

  /**
   * Get flagged products
   */
  getFlaggedProducts(page = 1, limit = 20): Observable<AdminProductsListResponse> {
    return this.getProducts({ status: 'flagged', page, limit });
  }

  /**
   * Search products by name or SKU
   */
  searchProducts(query: string, page = 1, limit = 20): Observable<AdminProductsListResponse> {
    return this.getProducts({ search: query, page, limit });
  }

  /**
   * Get price anomalies data only
   */
  getPriceAnomaliesData(): Observable<PriceAnomaly[]> {
    return this.getPriceAnomalies().pipe(
      map(response => response.data.anomalies)
    );
  }

  /**
   * Get product stats data only
   */
  getStatsData(): Observable<ProductStats> {
    return this.getProductStats().pipe(
      map(response => response.data)
    );
  }

  /**
   * Bulk approve multiple products by IDs
   */
  bulkApprove(productIds: string[], remarks?: string): Observable<BulkOperationResult> {
    return this.bulkApproveProducts({ productIds, remarks }).pipe(
      map(response => response.data)
    );
  }
}
