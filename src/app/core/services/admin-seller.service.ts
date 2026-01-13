// ============================================
// ADMIN SELLER SERVICE
// Seller Management API - Parts 1 & 2
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import {
  Seller,
  SellerSummary,
  SellerFilters,
  ApproveSellerRequest,
  RejectSellerRequest,
  VerifyKycDocumentRequest,
  UpdateSellerStatusRequest,
  UpdateSellerProfileRequest,
  UpdateCommissionRequest,
  SellersListResponse,
  PendingApprovalResponse,
  SellerDetailResponse,
  ApproveSellerResponse,
  RejectSellerResponse,
  KycVerificationResponse,
  SellerStatusResponse,
  SellerProfileResponse,
  CommissionResponse,
  KycDocumentType,
  Pagination
} from '../models/seller.model';

@Injectable({
  providedIn: 'root'
})
export class AdminSellerService {
  private readonly apiUrl = `${environment.apiUrl}admin/sellers`;

  constructor(private http: HttpClient) {}

  // ============================================
  // SELLER LISTING & RETRIEVAL
  // ============================================

  /**
   * Get all sellers with filters
   * GET /admin/sellers
   */
  getSellers(filters?: SellerFilters): Observable<SellersListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.status) params = params.set('status', filters.status);
      if (filters.isApproved !== undefined) params = params.set('isApproved', filters.isApproved.toString());
      if (filters.kycStatus) params = params.set('kycStatus', filters.kycStatus);
      if (filters.search) params = params.set('search', filters.search);
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder.toString());
    }

    return this.http.get<SellersListResponse>(this.apiUrl, { params });
  }

  /**
   * Get sellers pending approval
   * GET /admin/sellers/pending-approval
   */
  getPendingApprovalSellers(): Observable<PendingApprovalResponse> {
    return this.http.get<PendingApprovalResponse>(`${this.apiUrl}/pending-approval`);
  }

  /**
   * Get seller by ID
   * GET /admin/sellers/:id
   */
  getSellerById(id: string): Observable<SellerDetailResponse> {
    return this.http.get<SellerDetailResponse>(`${this.apiUrl}/${id}`);
  }

  // ============================================
  // APPROVAL & REJECTION
  // ============================================

  /**
   * Approve seller
   * PUT /admin/sellers/:id/approve
   */
  approveSeller(id: string, data: ApproveSellerRequest): Observable<ApproveSellerResponse> {
    return this.http.put<ApproveSellerResponse>(`${this.apiUrl}/${id}/approve`, data);
  }

  /**
   * Reject seller
   * PUT /admin/sellers/:id/reject
   */
  rejectSeller(id: string, data: RejectSellerRequest): Observable<RejectSellerResponse> {
    return this.http.put<RejectSellerResponse>(`${this.apiUrl}/${id}/reject`, data);
  }

  // ============================================
  // KYC VERIFICATION
  // ============================================

  /**
   * Verify KYC document
   * PUT /admin/sellers/:id/kyc/:docType/verify
   */
  verifyKycDocument(
    sellerId: string,
    docType: KycDocumentType,
    data: VerifyKycDocumentRequest
  ): Observable<KycVerificationResponse> {
    return this.http.put<KycVerificationResponse>(
      `${this.apiUrl}/${sellerId}/kyc/${docType}/verify`,
      data
    );
  }

  // ============================================
  // STATUS MANAGEMENT
  // ============================================

  /**
   * Update seller status
   * PUT /admin/sellers/:id/status
   */
  updateSellerStatus(id: string, data: UpdateSellerStatusRequest): Observable<SellerStatusResponse> {
    return this.http.put<SellerStatusResponse>(`${this.apiUrl}/${id}/status`, data);
  }

  /**
   * Suspend seller
   */
  suspendSeller(id: string, reason: string): Observable<SellerStatusResponse> {
    return this.updateSellerStatus(id, { status: 'suspended', reason });
  }

  /**
   * Block seller
   */
  blockSeller(id: string, reason: string): Observable<SellerStatusResponse> {
    return this.updateSellerStatus(id, { status: 'blocked', reason });
  }

  /**
   * Activate seller
   */
  activateSeller(id: string): Observable<SellerStatusResponse> {
    return this.updateSellerStatus(id, { status: 'active' });
  }

  // ============================================
  // PROFILE MANAGEMENT
  // ============================================

  /**
   * Update seller profile
   * PUT /admin/sellers/:id/profile
   */
  updateSellerProfile(id: string, data: UpdateSellerProfileRequest): Observable<SellerProfileResponse> {
    return this.http.put<SellerProfileResponse>(`${this.apiUrl}/${id}/profile`, data);
  }

  /**
   * Update commission rate
   * PUT /admin/sellers/:id/commission
   */
  updateCommissionRate(id: string, data: UpdateCommissionRequest): Observable<CommissionResponse> {
    return this.http.put<CommissionResponse>(`${this.apiUrl}/${id}/commission`, data);
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  /**
   * Get sellers list data only
   */
  getSellersData(filters?: SellerFilters): Observable<{ sellers: SellerSummary[]; pagination: Pagination }> {
    return this.getSellers(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get seller data only
   */
  getSellerData(id: string): Observable<Seller> {
    return this.getSellerById(id).pipe(
      map(response => response.data.seller)
    );
  }

  /**
   * Get pending sellers count
   */
  getPendingCount(): Observable<number> {
    return this.getPendingApprovalSellers().pipe(
      map(response => response.data.pagination?.total || response.data.sellers.length)
    );
  }

  /**
   * Quick approve seller
   */
  quickApproveSeller(id: string, remarks?: string): Observable<ApproveSellerResponse> {
    return this.approveSeller(id, { remarks: remarks || 'Approved by admin' });
  }

  /**
   * Search sellers by store name or email
   */
  searchSellers(query: string, page = 1, limit = 20): Observable<SellersListResponse> {
    return this.getSellers({ search: query, page, limit });
  }

  /**
   * Get active sellers
   */
  getActiveSellers(page = 1, limit = 20): Observable<SellersListResponse> {
    return this.getSellers({ status: 'active', page, limit });
  }

  /**
   * Get suspended sellers
   */
  getSuspendedSellers(page = 1, limit = 20): Observable<SellersListResponse> {
    return this.getSellers({ status: 'suspended', page, limit });
  }

  /**
   * Get sellers with pending KYC
   */
  getKycPendingSellers(page = 1, limit = 20): Observable<SellersListResponse> {
    return this.getSellers({ kycStatus: 'pending', page, limit });
  }
}
