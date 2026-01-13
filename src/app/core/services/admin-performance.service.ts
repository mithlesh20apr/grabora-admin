// ============================================
// ADMIN PERFORMANCE SERVICE
// Performance & Badges API - Part 6
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import {
  SellerPerformanceSummary,
  SellerPerformanceDetail,
  LeaderboardEntry,
  BadgeDefinition,
  Badge,
  PerformanceFilters,
  LeaderboardFilters,
  AwardBadgeRequest,
  RevokeBadgeRequest,
  BulkAwardBadgeRequest,
  AutoAwardRequest,
  PerformanceListResponse,
  PerformanceDetailResponse,
  LeaderboardResponse,
  BadgesListResponse,
  AwardBadgeResponse,
  RevokeBadgeResponse,
  BulkAwardResponse,
  AutoAwardResponse,
  BadgeType,
  BulkAwardResult,
  AutoAwardData,
  Pagination
} from '../models/performance.model';
import { ApiResponse } from '../models/seller.model';

@Injectable({
  providedIn: 'root'
})
export class AdminPerformanceService {
  private readonly apiUrl = `${environment.apiUrl}admin/performance`;

  constructor(private http: HttpClient) {}

  // ============================================
  // PERFORMANCE LISTING
  // ============================================

  /**
   * Get sellers performance list
   * GET /admin/performance/sellers
   */
  getSellersPerformance(filters?: PerformanceFilters): Observable<PerformanceListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.grade) params = params.set('grade', filters.grade);
      if (filters.hasBadge) params = params.set('hasBadge', filters.hasBadge);
      if (filters.minRating !== undefined) params = params.set('minRating', filters.minRating.toString());
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder.toString());
    }

    return this.http.get<PerformanceListResponse>(`${this.apiUrl}/sellers`, { params });
  }

  /**
   * Get seller performance detail
   * GET /admin/performance/sellers/:sellerId
   */
  getSellerPerformance(sellerId: string): Observable<PerformanceDetailResponse> {
    return this.http.get<PerformanceDetailResponse>(`${this.apiUrl}/sellers/${sellerId}`);
  }

  // ============================================
  // LEADERBOARD
  // ============================================

  /**
   * Get performance leaderboard
   * GET /admin/performance/leaderboard
   */
  getLeaderboard(filters: LeaderboardFilters): Observable<LeaderboardResponse> {
    let params = new HttpParams()
      .set('metric', filters.metric);
    
    if (filters.limit) params = params.set('limit', filters.limit.toString());
    if (filters.period) params = params.set('period', filters.period.toString());

    return this.http.get<LeaderboardResponse>(`${this.apiUrl}/leaderboard`, { params });
  }

  // ============================================
  // BADGE MANAGEMENT
  // ============================================

  /**
   * Get all badge definitions
   * GET /admin/performance/badges
   */
  getBadges(): Observable<BadgesListResponse> {
    return this.http.get<BadgesListResponse>(`${this.apiUrl}/badges`);
  }

  /**
   * Award badge to seller
   * POST /admin/performance/badges/award
   */
  awardBadge(data: AwardBadgeRequest): Observable<AwardBadgeResponse> {
    return this.http.post<AwardBadgeResponse>(`${this.apiUrl}/badges/award`, data);
  }

  /**
   * Revoke badge from seller
   * DELETE /admin/performance/badges/:badgeId
   */
  revokeBadge(badgeId: string, data: RevokeBadgeRequest): Observable<RevokeBadgeResponse> {
    return this.http.delete<RevokeBadgeResponse>(`${this.apiUrl}/badges/${badgeId}`, {
      body: data
    });
  }

  /**
   * Bulk award badges
   * POST /admin/performance/badges/bulk-award
   */
  bulkAwardBadges(data: BulkAwardBadgeRequest): Observable<BulkAwardResponse> {
    return this.http.post<BulkAwardResponse>(`${this.apiUrl}/badges/bulk-award`, data);
  }

  /**
   * Auto award badges based on criteria
   * POST /admin/performance/badges/auto-award
   */
  autoAwardBadges(data?: AutoAwardRequest): Observable<AutoAwardResponse> {
    return this.http.post<AutoAwardResponse>(`${this.apiUrl}/badges/auto-award`, data || {});
  }

  // ============================================
  // HELPER METHODS - PERFORMANCE
  // ============================================

  /**
   * Get sellers performance data only
   */
  getSellersPerformanceData(filters?: PerformanceFilters): Observable<{ sellers: SellerPerformanceSummary[]; pagination: Pagination }> {
    return this.getSellersPerformance(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get seller performance data only
   */
  getSellerPerformanceData(sellerId: string): Observable<SellerPerformanceDetail> {
    return this.getSellerPerformance(sellerId).pipe(
      map(response => response.data.performance)
    );
  }

  /**
   * Get top performers by rating
   */
  getTopPerformersByRating(limit = 10, period = 30): Observable<LeaderboardEntry[]> {
    return this.getLeaderboard({ metric: 'rating', limit, period }).pipe(
      map(response => response.data.leaderboard)
    );
  }

  /**
   * Get top performers by orders
   */
  getTopPerformersByOrders(limit = 10, period = 30): Observable<LeaderboardEntry[]> {
    return this.getLeaderboard({ metric: 'orders', limit, period }).pipe(
      map(response => response.data.leaderboard)
    );
  }

  /**
   * Get top performers by revenue
   */
  getTopPerformersByRevenue(limit = 10, period = 30): Observable<LeaderboardEntry[]> {
    return this.getLeaderboard({ metric: 'revenue', limit, period }).pipe(
      map(response => response.data.leaderboard)
    );
  }

  /**
   * Get excellent performers
   */
  getExcellentPerformers(page = 1, limit = 20): Observable<PerformanceListResponse> {
    return this.getSellersPerformance({ grade: 'excellent', page, limit });
  }

  /**
   * Get poor performers
   */
  getPoorPerformers(page = 1, limit = 20): Observable<PerformanceListResponse> {
    return this.getSellersPerformance({ grade: 'poor', page, limit });
  }

  // ============================================
  // HELPER METHODS - BADGES
  // ============================================

  /**
   * Get badges data only
   */
  getBadgesData(): Observable<BadgeDefinition[]> {
    return this.getBadges().pipe(
      map(response => response.data.badges)
    );
  }

  /**
   * Award specific badge type to seller
   */
  awardSpecificBadge(sellerId: string, badgeType: BadgeType, reason?: string, expiresAt?: string): Observable<AwardBadgeResponse> {
    return this.awardBadge({ sellerId, badgeType, reason, expiresAt });
  }

  /**
   * Award top seller badge
   */
  awardTopSellerBadge(sellerId: string, reason?: string): Observable<AwardBadgeResponse> {
    return this.awardBadge({ sellerId, badgeType: 'top_seller', reason: reason || 'Awarded for excellent performance' });
  }

  /**
   * Award trusted seller badge
   */
  awardTrustedSellerBadge(sellerId: string, reason?: string): Observable<AwardBadgeResponse> {
    return this.awardBadge({ sellerId, badgeType: 'trusted_seller', reason: reason || 'Awarded for consistent quality' });
  }

  /**
   * Award fast shipper badge
   */
  awardFastShipperBadge(sellerId: string, reason?: string): Observable<AwardBadgeResponse> {
    return this.awardBadge({ sellerId, badgeType: 'fast_shipper', reason: reason || 'Awarded for fast shipping' });
  }

  /**
   * Bulk award top seller badges
   */
  bulkAwardTopSellerBadges(sellerIds: string[], reason?: string): Observable<BulkAwardResult> {
    return this.bulkAwardBadges({ sellerIds, badgeType: 'top_seller', reason }).pipe(
      map(response => response.data)
    );
  }

  /**
   * Auto award all badge types
   */
  autoAwardAllBadges(): Observable<AutoAwardData> {
    return this.autoAwardBadges().pipe(
      map(response => response.data)
    );
  }

  /**
   * Auto award specific badge type
   */
  autoAwardBadgeType(badgeType: BadgeType): Observable<AutoAwardData> {
    return this.autoAwardBadges({ badgeType }).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get sellers with specific badge
   */
  getSellersWithBadge(badgeType: BadgeType, page = 1, limit = 20): Observable<PerformanceListResponse> {
    return this.getSellersPerformance({ hasBadge: badgeType, page, limit });
  }

  /**
   * Get high rated sellers (rating >= 4.5)
   */
  getHighRatedSellers(page = 1, limit = 20): Observable<PerformanceListResponse> {
    return this.getSellersPerformance({ minRating: 4.5, page, limit });
  }

  /**
   * Get badges by seller
   * GET /admin/performance/sellers/:sellerId/badges
   */
  getBadgesBySeller(sellerId: string): Observable<ApiResponse<{ badges: Badge[] }>> {
    return this.http.get<ApiResponse<{ badges: Badge[] }>>(`${this.apiUrl}/sellers/${sellerId}/badges`);
  }
}
