// ============================================
// ADMIN FINANCE SERVICE
// Finance & Settlements API - Part 5
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import {
  SellerWallet,
  WalletSummary,
  WalletTransaction,
  Settlement,
  SettlementStats,
  WalletFilters,
  WalletAdjustRequest,
  WalletHoldRequest,
  WalletReleaseHoldRequest,
  SettlementFilters,
  CreateSettlementRequest,
  PaySettlementRequest,
  RejectSettlementRequest,
  BulkPayRequest,
  WalletsListResponse,
  WalletDetailResponse,
  WalletAdjustResponse,
  WalletHoldResponse,
  WalletReleaseResponse,
  SettlementsListResponse,
  PendingSettlementsResponse,
  SettlementDetailResponse,
  CreateSettlementResponse,
  PaySettlementResponse,
  RejectSettlementResponse,
  BulkPayResponse,
  BulkPayData,
  Pagination
} from '../models/finance.model';
import { ApiResponse } from '../models/seller.model';

@Injectable({
  providedIn: 'root'
})
export class AdminFinanceService {
  private readonly apiUrl = `${environment.apiUrl}admin/finance`;

  constructor(private http: HttpClient) {}

  // ============================================
  // WALLET MANAGEMENT
  // ============================================

  /**
   * Get all seller wallets
   * GET /admin/finance/wallets
   */
  getWallets(filters?: WalletFilters): Observable<WalletsListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.sellerId) params = params.set('sellerId', filters.sellerId);
      if (filters.minBalance !== undefined) params = params.set('minBalance', filters.minBalance.toString());
      if (filters.maxBalance !== undefined) params = params.set('maxBalance', filters.maxBalance.toString());
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder.toString());
    }

    return this.http.get<WalletsListResponse>(`${this.apiUrl}/wallets`, { params });
  }

  /**
   * Get wallet by seller ID
   * GET /admin/finance/wallets/:sellerId
   */
  getWalletBySellerId(sellerId: string): Observable<WalletDetailResponse> {
    return this.http.get<WalletDetailResponse>(`${this.apiUrl}/wallets/${sellerId}`);
  }

  /**
   * Adjust wallet balance (credit/debit)
   * POST /admin/finance/wallets/:sellerId/adjust
   */
  adjustWallet(sellerId: string, data: WalletAdjustRequest): Observable<WalletAdjustResponse> {
    return this.http.post<WalletAdjustResponse>(`${this.apiUrl}/wallets/${sellerId}/adjust`, data);
  }

  /**
   * Place amount on hold
   * POST /admin/finance/wallets/:sellerId/hold
   */
  holdWalletAmount(sellerId: string, data: WalletHoldRequest): Observable<WalletHoldResponse> {
    return this.http.post<WalletHoldResponse>(`${this.apiUrl}/wallets/${sellerId}/hold`, data);
  }

  /**
   * Release hold amount
   * POST /admin/finance/wallets/:sellerId/release-hold
   */
  releaseHoldAmount(sellerId: string, data: WalletReleaseHoldRequest): Observable<WalletReleaseResponse> {
    return this.http.post<WalletReleaseResponse>(`${this.apiUrl}/wallets/${sellerId}/release-hold`, data);
  }

  // ============================================
  // SETTLEMENT MANAGEMENT
  // ============================================

  /**
   * Get all settlements
   * GET /admin/finance/settlements
   */
  getSettlements(filters?: SettlementFilters): Observable<SettlementsListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.status) params = params.set('status', filters.status);
      if (filters.sellerId) params = params.set('sellerId', filters.sellerId);
      if (filters.startDate) params = params.set('startDate', filters.startDate);
      if (filters.endDate) params = params.set('endDate', filters.endDate);
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder.toString());
    }

    return this.http.get<SettlementsListResponse>(`${this.apiUrl}/settlements`, { params });
  }

  /**
   * Get pending settlements
   * GET /admin/finance/settlements/pending
   */
  getPendingSettlements(): Observable<PendingSettlementsResponse> {
    return this.http.get<PendingSettlementsResponse>(`${this.apiUrl}/settlements/pending`);
  }

  /**
   * Get settlement by ID
   * GET /admin/finance/settlements/:id
   */
  getSettlementById(id: string): Observable<SettlementDetailResponse> {
    return this.http.get<SettlementDetailResponse>(`${this.apiUrl}/settlements/${id}`);
  }

  /**
   * Create settlement
   * POST /admin/finance/settlements/create
   */
  createSettlement(data: CreateSettlementRequest): Observable<CreateSettlementResponse> {
    return this.http.post<CreateSettlementResponse>(`${this.apiUrl}/settlements/create`, data);
  }

  /**
   * Pay settlement
   * PUT /admin/finance/settlements/:id/pay
   */
  paySettlement(id: string, data: PaySettlementRequest): Observable<PaySettlementResponse> {
    return this.http.put<PaySettlementResponse>(`${this.apiUrl}/settlements/${id}/pay`, data);
  }

  /**
   * Reject settlement
   * PUT /admin/finance/settlements/:id/reject
   */
  rejectSettlement(id: string, data: RejectSettlementRequest): Observable<RejectSettlementResponse> {
    return this.http.put<RejectSettlementResponse>(`${this.apiUrl}/settlements/${id}/reject`, data);
  }

  /**
   * Bulk pay settlements
   * POST /admin/finance/settlements/bulk-pay
   */
  bulkPaySettlements(data: BulkPayRequest): Observable<BulkPayResponse> {
    return this.http.post<BulkPayResponse>(`${this.apiUrl}/settlements/bulk-pay`, data);
  }

  // ============================================
  // HELPER METHODS - WALLETS
  // ============================================

  /**
   * Get wallets list data only
   */
  getWalletsData(filters?: WalletFilters): Observable<{ wallets: SellerWallet[]; summary: WalletSummary; pagination: Pagination }> {
    return this.getWallets(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get wallet data only
   */
  getWalletData(sellerId: string): Observable<WalletDetailResponse['data']> {
    return this.getWalletBySellerId(sellerId).pipe(
      map(response => response.data)
    );
  }

  /**
   * Credit wallet
   */
  creditWallet(sellerId: string, amount: number, reason: string, reference?: string): Observable<WalletAdjustResponse> {
    return this.adjustWallet(sellerId, { type: 'credit', amount, reason, reference });
  }

  /**
   * Debit wallet
   */
  debitWallet(sellerId: string, amount: number, reason: string, reference?: string): Observable<WalletAdjustResponse> {
    return this.adjustWallet(sellerId, { type: 'debit', amount, reason, reference });
  }

  /**
   * Get wallet summary
   */
  getWalletSummary(): Observable<WalletSummary> {
    return this.getWallets({ page: 1, limit: 1 }).pipe(
      map(response => response.data.summary)
    );
  }

  // ============================================
  // HELPER METHODS - SETTLEMENTS
  // ============================================

  /**
   * Get settlements list data only
   */
  getSettlementsData(filters?: SettlementFilters): Observable<{ settlements: Settlement[]; stats: SettlementStats; pagination: Pagination }> {
    return this.getSettlements(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get settlement data only
   */
  getSettlementData(id: string): Observable<Settlement> {
    return this.getSettlementById(id).pipe(
      map(response => response.data.settlement)
    );
  }

  /**
   * Get pending settlements amount
   */
  getPendingSettlementsAmount(): Observable<number> {
    return this.getPendingSettlements().pipe(
      map(response => response.data.totalPendingAmount)
    );
  }

  /**
   * Get pending settlements count
   */
  getPendingSettlementsCount(): Observable<number> {
    return this.getPendingSettlements().pipe(
      map(response => response.data.pagination?.total || response.data.settlements.length)
    );
  }

  /**
   * Get settlements by seller
   */
  getSettlementsBySeller(sellerId: string, page = 1, limit = 20): Observable<SettlementsListResponse> {
    return this.getSettlements({ sellerId, page, limit });
  }

  /**
   * Get settlements by status
   */
  getSettlementsByStatus(status: SettlementFilters['status'], page = 1, limit = 20): Observable<SettlementsListResponse> {
    return this.getSettlements({ status, page, limit });
  }

  /**
   * Get completed settlements
   */
  getCompletedSettlements(page = 1, limit = 20): Observable<SettlementsListResponse> {
    return this.getSettlements({ status: 'completed', page, limit });
  }

  /**
   * Get failed settlements
   */
  getFailedSettlements(page = 1, limit = 20): Observable<SettlementsListResponse> {
    return this.getSettlements({ status: 'failed', page, limit });
  }

  /**
   * Quick pay settlement with NEFT
   */
  quickPaySettlement(id: string, utrNumber: string, bankReference: string, remarks?: string): Observable<PaySettlementResponse> {
    return this.paySettlement(id, {
      utrNumber,
      bankReference,
      paymentMode: 'neft',
      remarks
    });
  }

  /**
   * Bulk pay with NEFT
   */
  bulkPayWithNeft(settlementIds: string[], remarks?: string): Observable<BulkPayData> {
    return this.bulkPaySettlements({
      settlementIds,
      paymentMode: 'neft',
      remarks
    }).pipe(map(response => response.data));
  }

  /**
   * Get settlement statistics
   */
  getSettlementStats(): Observable<SettlementStats> {
    return this.getSettlements({ page: 1, limit: 1 }).pipe(
      map(response => response.data.stats)
    );
  }
}
