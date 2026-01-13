// ============================================
// ADMIN GROWTH SERVICE
// Growth & Promotion API - Part 8
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import {
  FeaturedSeller,
  BoostedSeller,
  Campaign,
  GrowthOverview,
  TopGrowingSeller,
  SellerNeedingAttention,
  HighPotentialSeller,
  UnderservedCategory,
  BadgeUpgradeEligible,
  GrowthStats,
  FeaturedSellersFilters,
  FeatureSellerRequest,
  RemoveFeaturedRequest,
  ReorderFeaturedRequest,
  BoostSellerRequest,
  CampaignFilters,
  CreateCampaignRequest,
  BulkPromoteRequest,
  FeaturedSellersResponse,
  FeatureSellerResponse,
  RemoveFeaturedResponse,
  ReorderFeaturedResponse,
  BoostSellerResponse,
  CampaignsListResponse,
  CreateCampaignResponse,
  GrowthInsightsResponse,
  GrowthOpportunitiesResponse,
  BulkPromoteResponse,
  GrowthStatsResponse,
  BulkPromoteResult,
  Pagination
} from '../models/growth.model';
import { ApiResponse } from '../models/seller.model';

@Injectable({
  providedIn: 'root'
})
export class AdminGrowthService {
  private readonly apiUrl = `${environment.apiUrl}admin/growth`;

  constructor(private http: HttpClient) {}

  // ============================================
  // FEATURED SELLERS
  // ============================================

  /**
   * Get featured sellers
   * GET /admin/growth/featured-sellers
   */
  getFeaturedSellers(filters?: FeaturedSellersFilters): Observable<FeaturedSellersResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder.toString());
    }

    return this.http.get<FeaturedSellersResponse>(`${this.apiUrl}/featured-sellers`, { params });
  }

  /**
   * Feature a seller
   * POST /admin/growth/featured-sellers/:sellerId
   */
  featureSeller(sellerId: string, data: FeatureSellerRequest): Observable<FeatureSellerResponse> {
    return this.http.post<FeatureSellerResponse>(`${this.apiUrl}/featured-sellers/${sellerId}`, data);
  }

  /**
   * Remove seller from featured
   * DELETE /admin/growth/featured-sellers/:sellerId
   */
  removeFeaturedSeller(sellerId: string, data: RemoveFeaturedRequest): Observable<RemoveFeaturedResponse> {
    return this.http.delete<RemoveFeaturedResponse>(`${this.apiUrl}/featured-sellers/${sellerId}`, {
      body: data
    });
  }

  /**
   * Reorder featured sellers
   * PUT /admin/growth/featured-sellers/reorder
   */
  reorderFeaturedSellers(data: ReorderFeaturedRequest): Observable<ReorderFeaturedResponse> {
    return this.http.put<ReorderFeaturedResponse>(`${this.apiUrl}/featured-sellers/reorder`, data);
  }

  // ============================================
  // SELLER BOOST
  // ============================================

  /**
   * Boost seller visibility
   * POST /admin/growth/boost/:sellerId
   */
  boostSeller(sellerId: string, data: BoostSellerRequest): Observable<BoostSellerResponse> {
    return this.http.post<BoostSellerResponse>(`${this.apiUrl}/boost/${sellerId}`, data);
  }

  // ============================================
  // CAMPAIGNS
  // ============================================

  /**
   * Get all campaigns
   * GET /admin/growth/campaigns
   */
  getCampaigns(filters?: CampaignFilters): Observable<CampaignsListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.sellerId) params = params.set('sellerId', filters.sellerId);
      if (filters.type) params = params.set('type', filters.type);
      if (filters.isActive !== undefined) params = params.set('isActive', filters.isActive.toString());
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder.toString());
    }

    return this.http.get<CampaignsListResponse>(`${this.apiUrl}/campaigns`, { params });
  }

  /**
   * Create campaign
   * POST /admin/growth/campaigns
   */
  createCampaign(data: CreateCampaignRequest): Observable<CreateCampaignResponse> {
    return this.http.post<CreateCampaignResponse>(`${this.apiUrl}/campaigns`, data);
  }

  /**
   * Get campaign by ID
   * GET /admin/growth/campaigns/:id
   */
  getCampaignById(campaignId: string): Observable<ApiResponse<{ campaign: Campaign }>> {
    return this.http.get<ApiResponse<{ campaign: Campaign }>>(`${this.apiUrl}/campaigns/${campaignId}`);
  }

  /**
   * Update campaign
   * PUT /admin/growth/campaigns/:id
   */
  updateCampaign(campaignId: string, data: Partial<CreateCampaignRequest>): Observable<ApiResponse<{ campaign: Campaign }>> {
    return this.http.put<ApiResponse<{ campaign: Campaign }>>(`${this.apiUrl}/campaigns/${campaignId}`, data);
  }

  /**
   * Delete campaign
   * DELETE /admin/growth/campaigns/:id
   */
  deleteCampaign(campaignId: string): Observable<ApiResponse<{ message: string }>> {
    return this.http.delete<ApiResponse<{ message: string }>>(`${this.apiUrl}/campaigns/${campaignId}`);
  }

  // ============================================
  // INSIGHTS & OPPORTUNITIES
  // ============================================

  /**
   * Get growth insights
   * GET /admin/growth/insights
   */
  getGrowthInsights(): Observable<GrowthInsightsResponse> {
    return this.http.get<GrowthInsightsResponse>(`${this.apiUrl}/insights`);
  }

  /**
   * Get growth opportunities
   * GET /admin/growth/opportunities
   */
  getGrowthOpportunities(): Observable<GrowthOpportunitiesResponse> {
    return this.http.get<GrowthOpportunitiesResponse>(`${this.apiUrl}/opportunities`);
  }

  // ============================================
  // BULK OPERATIONS
  // ============================================

  /**
   * Bulk promote sellers
   * POST /admin/growth/bulk-promote
   */
  bulkPromoteSellers(data: BulkPromoteRequest): Observable<BulkPromoteResponse> {
    return this.http.post<BulkPromoteResponse>(`${this.apiUrl}/bulk-promote`, data);
  }

  // ============================================
  // STATISTICS
  // ============================================

  /**
   * Get growth statistics
   * GET /admin/growth/stats
   */
  getGrowthStats(): Observable<GrowthStatsResponse> {
    return this.http.get<GrowthStatsResponse>(`${this.apiUrl}/stats`);
  }

  // ============================================
  // HELPER METHODS - FEATURED SELLERS
  // ============================================

  /**
   * Get featured sellers data only
   */
  getFeaturedSellersData(filters?: FeaturedSellersFilters): Observable<{ sellers: FeaturedSeller[]; pagination: Pagination }> {
    return this.getFeaturedSellers(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Quick feature seller
   */
  quickFeatureSeller(sellerId: string, position = 1, reason?: string): Observable<FeatureSellerResponse> {
    return this.featureSeller(sellerId, { 
      position, 
      reason: reason || 'Featured by admin' 
    });
  }

  /**
   * Feature seller for specific period
   */
  featureSellerForPeriod(sellerId: string, startDate: string, endDate: string, position = 1, reason?: string): Observable<FeatureSellerResponse> {
    return this.featureSeller(sellerId, { position, startDate, endDate, reason });
  }

  /**
   * Quick remove from featured
   */
  quickRemoveFeatured(sellerId: string): Observable<RemoveFeaturedResponse> {
    return this.removeFeaturedSeller(sellerId, { reason: 'Removed by admin' });
  }

  // ============================================
  // HELPER METHODS - BOOST
  // ============================================

  /**
   * Boost seller visibility
   */
  boostVisibility(sellerId: string, duration: number, multiplier = 2.0, reason?: string): Observable<BoostSellerResponse> {
    return this.boostSeller(sellerId, {
      boostType: 'visibility',
      boostMultiplier: multiplier,
      duration,
      reason
    });
  }

  /**
   * Boost seller search rank
   */
  boostSearchRank(sellerId: string, duration: number, multiplier = 2.0, reason?: string): Observable<BoostSellerResponse> {
    return this.boostSeller(sellerId, {
      boostType: 'search_rank',
      boostMultiplier: multiplier,
      duration,
      reason
    });
  }

  /**
   * Boost seller on homepage
   */
  boostHomepage(sellerId: string, duration: number, multiplier = 2.0, reason?: string): Observable<BoostSellerResponse> {
    return this.boostSeller(sellerId, {
      boostType: 'homepage',
      boostMultiplier: multiplier,
      duration,
      reason
    });
  }

  // ============================================
  // HELPER METHODS - CAMPAIGNS
  // ============================================

  /**
   * Get campaigns data only
   */
  getCampaignsData(filters?: CampaignFilters): Observable<{ campaigns: Campaign[]; pagination: Pagination }> {
    return this.getCampaigns(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get active campaigns
   */
  getActiveCampaigns(page = 1, limit = 20): Observable<CampaignsListResponse> {
    return this.getCampaigns({ isActive: true, page, limit });
  }

  /**
   * Get campaigns by seller
   */
  getCampaignsBySeller(sellerId: string, page = 1, limit = 20): Observable<CampaignsListResponse> {
    return this.getCampaigns({ sellerId, page, limit });
  }

  /**
   * Create flash sale campaign
   */
  createFlashSale(
    sellerId: string,
    name: string,
    discountValue: number,
    startDate: string,
    endDate: string,
    options?: Partial<CreateCampaignRequest>
  ): Observable<CreateCampaignResponse> {
    return this.createCampaign({
      sellerId,
      name,
      type: 'flash_sale',
      discountType: 'percentage',
      discountValue,
      startDate,
      endDate,
      applicableProducts: 'all',
      isActive: true,
      ...options
    });
  }

  /**
   * Create discount campaign
   */
  createDiscountCampaign(
    sellerId: string,
    name: string,
    discountValue: number,
    startDate: string,
    endDate: string,
    options?: Partial<CreateCampaignRequest>
  ): Observable<CreateCampaignResponse> {
    return this.createCampaign({
      sellerId,
      name,
      type: 'discount',
      discountType: 'percentage',
      discountValue,
      startDate,
      endDate,
      applicableProducts: 'all',
      isActive: true,
      ...options
    });
  }

  // ============================================
  // HELPER METHODS - INSIGHTS
  // ============================================

  /**
   * Get growth insights data only
   */
  getInsightsData(): Observable<GrowthInsightsResponse['data']> {
    return this.getGrowthInsights().pipe(
      map(response => response.data)
    );
  }

  /**
   * Get growth overview
   */
  getGrowthOverview(): Observable<GrowthOverview> {
    return this.getGrowthInsights().pipe(
      map(response => response.data.overview)
    );
  }

  /**
   * Get top growing sellers
   */
  getTopGrowingSellers(): Observable<TopGrowingSeller[]> {
    return this.getGrowthInsights().pipe(
      map(response => response.data.topGrowing)
    );
  }

  /**
   * Get sellers needing attention
   */
  getSellersNeedingAttention(): Observable<SellerNeedingAttention[]> {
    return this.getGrowthInsights().pipe(
      map(response => response.data.needsAttention)
    );
  }

  // ============================================
  // HELPER METHODS - OPPORTUNITIES
  // ============================================

  /**
   * Get opportunities data only
   */
  getOpportunitiesData(): Observable<GrowthOpportunitiesResponse['data']> {
    return this.getGrowthOpportunities().pipe(
      map(response => response.data)
    );
  }

  /**
   * Get high potential sellers
   */
  getHighPotentialSellers(): Observable<HighPotentialSeller[]> {
    return this.getGrowthOpportunities().pipe(
      map(response => response.data.highPotentialSellers)
    );
  }

  /**
   * Get underserved categories
   */
  getUnderservedCategories(): Observable<UnderservedCategory[]> {
    return this.getGrowthOpportunities().pipe(
      map(response => response.data.underservedCategories)
    );
  }

  /**
   * Get badge upgrade ready sellers
   */
  getBadgeUpgradeReadySellers(): Observable<BadgeUpgradeEligible[]> {
    return this.getGrowthOpportunities().pipe(
      map(response => response.data.badgeUpgradeReady)
    );
  }

  // ============================================
  // HELPER METHODS - BULK OPERATIONS
  // ============================================

  /**
   * Bulk feature sellers
   */
  bulkFeatureSellers(sellerIds: string[], duration: number, reason?: string): Observable<BulkPromoteResult> {
    return this.bulkPromoteSellers({
      sellerIds,
      promotionType: 'feature',
      duration,
      reason
    }).pipe(map(response => response.data));
  }

  /**
   * Bulk boost sellers
   */
  bulkBoostSellers(sellerIds: string[], duration: number, reason?: string): Observable<BulkPromoteResult> {
    return this.bulkPromoteSellers({
      sellerIds,
      promotionType: 'boost',
      duration,
      reason
    }).pipe(map(response => response.data));
  }

  // ============================================
  // HELPER METHODS - STATISTICS
  // ============================================

  /**
   * Get growth stats data only
   */
  getStatsData(): Observable<GrowthStats> {
    return this.getGrowthStats().pipe(
      map(response => response.data)
    );
  }

  /**
   * Get featured sellers count
   */
  getFeaturedCount(): Observable<number> {
    return this.getGrowthStats().pipe(
      map(response => response.data.featured)
    );
  }

  /**
   * Get boosted sellers count
   */
  getBoostedCount(): Observable<number> {
    return this.getGrowthStats().pipe(
      map(response => response.data.boosted)
    );
  }

  /**
   * Get new sellers count in period
   */
  getNewSellersCount(): Observable<number> {
    return this.getGrowthStats().pipe(
      map(response => response.data.newInPeriod)
    );
  }
}
