// ============================================
// SELLER ADMIN SERVICE (Basic Admin Module)
// API: /api/v2/seller/admin/*
// Basic CRUD operations for seller management
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

import {
  SellerAdminListFilters,
  RejectSellerAdminRequest,
  SuspendSellerAdminRequest,
  VerifyKycAdminRequest,
  AwardBadgeAdminRequest,
  SellerAdminListResponse,
  SellerAdminStatsResponse,
  SellerAdminDetailResponse,
  ApproveSellerAdminResponse,
  RejectSellerAdminResponse,
  SuspendSellerAdminResponse,
  ReactivateSellerAdminResponse,
  KycVerifyAdminResponse,
  BadgeAwardAdminResponse
} from '../models/seller-admin.model';

@Injectable({
  providedIn: 'root'
})
export class SellerAdminService {
  private readonly apiUrl = `${environment.apiUrl}seller/admin`;

  constructor(private http: HttpClient) {}

  // ============================================
  // 5.1 LIST ALL SELLERS
  // GET /api/v2/seller/admin/list
  // ============================================

  /**
   * Get list of sellers with filters
   * @param filters - Optional filters for pagination, status, search etc.
   */
  getSellerList(filters?: SellerAdminListFilters): Observable<SellerAdminListResponse> {
    let params = new HttpParams();

    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.status) params = params.set('status', filters.status);
      if (filters.isApproved !== undefined) params = params.set('isApproved', filters.isApproved.toString());
      if (filters.isKycCompleted !== undefined) params = params.set('isKycCompleted', filters.isKycCompleted.toString());
      if (filters.search) params = params.set('search', filters.search);
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder !== undefined) params = params.set('sortOrder', filters.sortOrder.toString());
    }

    return this.http.get<SellerAdminListResponse>(`${this.apiUrl}/list`, { params });
  }

  // ============================================
  // 5.2 GET SELLER STATISTICS
  // GET /api/v2/seller/admin/stats
  // ============================================

  /**
   * Get seller statistics
   */
  getSellerStats(): Observable<SellerAdminStatsResponse> {
    return this.http.get<SellerAdminStatsResponse>(`${this.apiUrl}/stats`);
  }

  // ============================================
  // 5.3 GET SELLER BY ID
  // GET /api/v2/seller/admin/:id
  // ============================================

  /**
   * Get seller details by ID
   * @param id - Seller ID
   */
  getSellerById(id: string): Observable<SellerAdminDetailResponse> {
    return this.http.get<SellerAdminDetailResponse>(`${this.apiUrl}/${id}`);
  }

  // ============================================
  // 5.4 APPROVE SELLER
  // POST /api/v2/seller/admin/:id/approve
  // ============================================

  /**
   * Approve a seller
   * @param id - Seller ID
   */
  approveSeller(id: string): Observable<ApproveSellerAdminResponse> {
    return this.http.post<ApproveSellerAdminResponse>(`${this.apiUrl}/${id}/approve`, {});
  }

  // ============================================
  // 5.5 REJECT SELLER
  // POST /api/v2/seller/admin/:id/reject
  // ============================================

  /**
   * Reject a seller
   * @param id - Seller ID
   * @param data - Rejection reason
   */
  rejectSeller(id: string, data: RejectSellerAdminRequest): Observable<RejectSellerAdminResponse> {
    return this.http.post<RejectSellerAdminResponse>(`${this.apiUrl}/${id}/reject`, data);
  }

  // ============================================
  // 5.6 SUSPEND SELLER
  // POST /api/v2/seller/admin/:id/suspend
  // ============================================

  /**
   * Suspend a seller
   * @param id - Seller ID
   * @param data - Suspension reason
   */
  suspendSeller(id: string, data: SuspendSellerAdminRequest): Observable<SuspendSellerAdminResponse> {
    return this.http.post<SuspendSellerAdminResponse>(`${this.apiUrl}/${id}/suspend`, data);
  }

  // ============================================
  // 5.7 REACTIVATE SELLER
  // POST /api/v2/seller/admin/:id/reactivate
  // ============================================

  /**
   * Reactivate a suspended seller
   * @param id - Seller ID
   */
  reactivateSeller(id: string): Observable<ReactivateSellerAdminResponse> {
    return this.http.post<ReactivateSellerAdminResponse>(`${this.apiUrl}/${id}/reactivate`, {});
  }

  // ============================================
  // 5.8 VERIFY KYC DOCUMENT
  // POST /api/v2/seller/admin/:id/kyc/:documentId/verify
  // ============================================

  /**
   * Verify or reject a KYC document
   * @param sellerId - Seller ID
   * @param documentId - KYC Document ID
   * @param data - Verification status and optional rejection reason
   */
  verifyKycDocument(sellerId: string, documentId: string, data: VerifyKycAdminRequest): Observable<KycVerifyAdminResponse> {
    return this.http.post<KycVerifyAdminResponse>(`${this.apiUrl}/${sellerId}/kyc/${documentId}/verify`, data);
  }

  // ============================================
  // 5.9 AWARD BADGE
  // POST /api/v2/seller/admin/:id/badge
  // ============================================

  /**
   * Award a badge to a seller
   * @param id - Seller ID
   * @param data - Badge type and optional expiry
   */
  awardBadge(id: string, data: AwardBadgeAdminRequest): Observable<BadgeAwardAdminResponse> {
    return this.http.post<BadgeAwardAdminResponse>(`${this.apiUrl}/${id}/badge`, data);
  }
}
