// ============================================
// GROWTH & PROMOTION MODELS
// Admin Growth Module - Part 8
// ============================================

import { Pagination, ApiResponse, SellerReference, SellerMetrics } from './seller.model';
import { Badge } from './performance.model';
export type { Pagination };

// Campaign Status Type
export type CampaignStatus = 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';

// Growth & Promotion Types
export type BoostType = 'visibility' | 'search_rank' | 'homepage';
export type CampaignType = 'discount' | 'flash_sale' | 'promotion' | 'festive' | 'clearance';
export type DiscountType = 'percentage' | 'fixed' | 'flat';
export type PromotionType = 'feature' | 'boost';

// Featured Seller Promotion
export interface SellerPromotion {
  isFeatured: boolean;
  featuredPosition?: number;
  featuredAt?: string;
  featuredUntil?: string;
  featuredBy?: string;
  reason?: string;
}

// Featured Seller Interface
export interface FeaturedSeller {
  _id: string;
  id?: string; // Alias for _id
  sellerId: string;
  storeName: string;
  metrics: SellerMetrics;
  promotion: SellerPromotion;
  badges?: Badge[];
  position?: number;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

// Seller Boost Interface
export interface SellerBoost {
  isActive: boolean;
  type: BoostType;
  multiplier: number;
  startDate?: string;
  endDate: string;
  reason?: string;
  boostedBy?: string;
}

// Boosted Seller Interface
export interface BoostedSeller {
  sellerId: string;
  storeName?: string;
  boost: SellerBoost;
}

// Campaign Interface
export interface Campaign {
  _id?: string;
  id?: string; // Alias for _id
  campaignId: string;
  name: string;
  type: CampaignType;
  status: CampaignStatus;
  description?: string;
  seller?: SellerReference;
  sellerIds?: string[];
  discountType: DiscountType;
  discountValue: number;
  minOrderValue?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  applicableProducts: 'all' | 'selected' | string[];
  budget?: number;
  usedBudget?: number;
  isActive: boolean;
  createdAt?: string;
  createdBy?: string;
}

// Growth Insights Overview
export interface GrowthOverview {
  newSellers: number;
  newSellersGrowth: string;
  activeSellers: number;
  totalSellers: number;
  activeGrowth?: string;
}

// Top Growing Seller
export interface TopGrowingSeller {
  _id: string;
  orderCount: number;
  revenue: number;
  seller: SellerReference;
  growth?: number;
}

// Issue Interface
export interface SellerIssue {
  type: 'low_rating' | 'high_cancellation' | 'high_return' | 'low_sales' | 'inactive';
  value: number;
  threshold: number;
  severity?: 'warning' | 'critical';
}

// Seller Needing Attention
export interface SellerNeedingAttention {
  seller: SellerReference & { metrics?: SellerMetrics };
  issues: SellerIssue[];
}

// High Potential Seller
export interface HighPotentialSeller {
  seller: SellerReference & { metrics?: SellerMetrics };
  recommendation: string;
  score?: number;
}

// Underserved Category
export interface UnderservedCategory {
  category: string;
  categoryId?: string;
  sellerCount: number;
  productCount: number;
  demandScore?: number;
}

// Badge Upgrade Eligible Seller
export interface BadgeUpgradeEligible {
  seller: SellerReference & { metrics?: SellerMetrics };
  eligibleFor: string[];
}

// Seller Order for Featured Reorder
export interface SellerOrder {
  sellerId: string;
  position: number;
}

// Bulk Promote Result
export interface BulkPromoteResult {
  promotionType: PromotionType;
  duration: string;
  totalProcessed: number;
  successCount: number;
  failedCount: number;
  results: {
    success: Array<{ sellerId: string; storeName: string }>;
    failed: Array<{ sellerId: string; reason: string }>;
  };
}

// Growth Stats
export interface GrowthStats {
  period: string;
  total: number;
  approved: number;
  active: number;
  featured: number;
  boosted: number;
  newInPeriod: number;
  byStatus: {
    active: number;
    suspended: number;
    blocked: number;
  };
  withBadges: number;
  averages: {
    rating: string;
    orders: number;
    revenue: number;
  };
}

// ============================================
// REQUEST DTOs
// ============================================

// Featured Sellers Filters
export interface FeaturedSellerFilters {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: number;
}

// Alias for backwards compatibility
export type FeaturedSellersFilters = FeaturedSellerFilters;

// Feature Seller Request
export interface FeatureSellerRequest {
  position?: number;
  startDate?: string;
  endDate?: string;
  reason?: string;
}

// Remove Featured Request
export interface RemoveFeaturedRequest {
  reason: string;
}

// Reorder Featured Request
export interface ReorderFeaturedRequest {
  sellerOrder: SellerOrder[];
}

// Boost Seller Request
export interface BoostSellerRequest {
  boostType: BoostType;
  boostMultiplier: number;
  duration: number; // days
  reason?: string;
}

// Campaign Filters
export interface CampaignFilters {
  page?: number;
  limit?: number;
  sellerId?: string;
  type?: CampaignType;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: number;
}

// Create Campaign Request
export interface CreateCampaignRequest {
  sellerId?: string;
  name: string;
  type: CampaignType;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderValue?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  applicableProducts: 'all' | 'selected' | string[];
  budget?: number;
  isActive?: boolean;
}

// Bulk Promote Request
export interface BulkPromoteRequest {
  sellerIds: string[];
  promotionType: PromotionType;
  duration: number; // days
  reason?: string;
}

// ============================================
// RESPONSE INTERFACES
// ============================================

// Featured Sellers List Response Data
export interface FeaturedSellersListData {
  sellers: FeaturedSeller[];
  pagination: Pagination;
}

// Feature Seller Response Data
export interface FeatureSellerData {
  seller: FeaturedSeller;
}

// Reorder Response Data
export interface ReorderFeaturedData {
  updated: number;
}

// Boost Seller Response Data
export interface BoostSellerData {
  seller: BoostedSeller;
}

// Campaigns List Response Data
export interface CampaignsListData {
  campaigns: Campaign[];
  pagination: Pagination;
}

// Create Campaign Response Data
export interface CreateCampaignData {
  campaign: {
    campaignId: string;
    name: string;
    type: CampaignType;
  };
}

// Growth Insights Response Data
export interface GrowthInsightsData {
  period: string;
  overview: GrowthOverview;
  topGrowing: TopGrowingSeller[];
  needsAttention: SellerNeedingAttention[];
}

// Growth Opportunities Response Data
export interface GrowthOpportunitiesData {
  highPotentialSellers: HighPotentialSeller[];
  underservedCategories: UnderservedCategory[];
  badgeUpgradeReady: BadgeUpgradeEligible[];
}

// Bulk Promote Response Data
export interface BulkPromoteData extends BulkPromoteResult {}

// Growth Stats Response Data
export interface GrowthStatsData extends GrowthStats {}

// Boost Config Interface (alias for SellerBoost)
export interface BoostConfig extends SellerBoost {}

// Growth Insights Interface (alias for GrowthInsightsData)
export interface GrowthInsights extends GrowthInsightsData {}

// Growth Opportunity Interface
export interface GrowthOpportunity {
  sellerId: string;
  storeName?: string;
  type: 'high_potential' | 'badge_upgrade' | 'underserved_category';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  recommendation: string;
  score?: number;
  category?: string;
}

// Update Campaign Request
export interface UpdateCampaignRequest extends Partial<CreateCampaignRequest> {}

// ============================================
// TYPE ALIASES FOR RESPONSES
// ============================================

export type FeaturedSellersResponse = ApiResponse<FeaturedSellersListData>;
export type FeatureSellerResponse = ApiResponse<FeatureSellerData>;
export type RemoveFeaturedResponse = ApiResponse<{ message: string }>;
export type ReorderFeaturedResponse = ApiResponse<ReorderFeaturedData>;
export type BoostSellerResponse = ApiResponse<BoostSellerData>;
export type CampaignsListResponse = ApiResponse<CampaignsListData>;
export type CreateCampaignResponse = ApiResponse<CreateCampaignData>;
export type GrowthInsightsResponse = ApiResponse<GrowthInsightsData>;
export type GrowthOpportunitiesResponse = ApiResponse<GrowthOpportunitiesData>;
export type BulkPromoteResponse = ApiResponse<BulkPromoteData>;
export type GrowthStatsResponse = ApiResponse<GrowthStatsData>;
