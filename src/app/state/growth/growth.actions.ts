// ============================================
// GROWTH STATE ACTIONS
// Admin Growth NgRx Actions
// ============================================

import { createAction, props } from '@ngrx/store';
import {
  FeaturedSeller,
  Campaign,
  BoostConfig,
  GrowthStats,
  GrowthInsights,
  GrowthOpportunity,
  FeaturedSellerFilters,
  CampaignFilters,
  FeatureSellerRequest,
  CreateCampaignRequest,
  UpdateCampaignRequest,
  BoostSellerRequest,
  BulkPromoteRequest,
  BulkPromoteResult,
  Pagination
} from '../../core/models/growth.model';

// ============================================
// LOAD FEATURED SELLERS
// ============================================

export const loadFeaturedSellers = createAction(
  '[Growth] Load Featured Sellers',
  props<{ filters?: FeaturedSellerFilters }>()
);

export const loadFeaturedSellersSuccess = createAction(
  '[Growth] Load Featured Sellers Success',
  props<{ featuredSellers: FeaturedSeller[]; pagination: Pagination }>()
);

export const loadFeaturedSellersFailure = createAction(
  '[Growth] Load Featured Sellers Failure',
  props<{ error: string }>()
);

// ============================================
// FEATURE SELLER
// ============================================

export const featureSeller = createAction(
  '[Growth] Feature Seller',
  props<{ sellerId: string; data: FeatureSellerRequest }>()
);

export const featureSellerSuccess = createAction(
  '[Growth] Feature Seller Success',
  props<{ featuredSeller: FeaturedSeller }>()
);

export const featureSellerFailure = createAction(
  '[Growth] Feature Seller Failure',
  props<{ error: string }>()
);

// ============================================
// REMOVE FEATURED SELLER
// ============================================

export const removeFeaturedSeller = createAction(
  '[Growth] Remove Featured Seller',
  props<{ id: string; reason?: string }>()
);

export const removeFeaturedSellerSuccess = createAction(
  '[Growth] Remove Featured Seller Success',
  props<{ id: string }>()
);

export const removeFeaturedSellerFailure = createAction(
  '[Growth] Remove Featured Seller Failure',
  props<{ error: string }>()
);

// ============================================
// UPDATE FEATURED SELLER
// ============================================

export const updateFeaturedSeller = createAction(
  '[Growth] Update Featured Seller',
  props<{ id: string; data: Partial<FeatureSellerRequest> }>()
);

export const updateFeaturedSellerSuccess = createAction(
  '[Growth] Update Featured Seller Success',
  props<{ featuredSeller: FeaturedSeller }>()
);

export const updateFeaturedSellerFailure = createAction(
  '[Growth] Update Featured Seller Failure',
  props<{ error: string }>()
);

// ============================================
// BOOST SELLER
// ============================================

export const boostSeller = createAction(
  '[Growth] Boost Seller',
  props<{ sellerId: string; data: BoostSellerRequest }>()
);

export const boostSellerSuccess = createAction(
  '[Growth] Boost Seller Success',
  props<{ sellerId: string; boost: BoostConfig }>()
);

export const boostSellerFailure = createAction(
  '[Growth] Boost Seller Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD CAMPAIGNS
// ============================================

export const loadCampaigns = createAction(
  '[Growth] Load Campaigns',
  props<{ filters?: CampaignFilters }>()
);

export const loadCampaignsSuccess = createAction(
  '[Growth] Load Campaigns Success',
  props<{ campaigns: Campaign[]; pagination: Pagination }>()
);

export const loadCampaignsFailure = createAction(
  '[Growth] Load Campaigns Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD CAMPAIGN BY ID
// ============================================

export const loadCampaignById = createAction(
  '[Growth] Load Campaign By ID',
  props<{ campaignId: string }>()
);

export const loadCampaignByIdSuccess = createAction(
  '[Growth] Load Campaign By ID Success',
  props<{ campaign: Campaign }>()
);

export const loadCampaignByIdFailure = createAction(
  '[Growth] Load Campaign By ID Failure',
  props<{ error: string }>()
);

// ============================================
// CREATE CAMPAIGN
// ============================================

export const createCampaign = createAction(
  '[Growth] Create Campaign',
  props<{ data: CreateCampaignRequest }>()
);

export const createCampaignSuccess = createAction(
  '[Growth] Create Campaign Success',
  props<{ campaign: Campaign }>()
);

export const createCampaignFailure = createAction(
  '[Growth] Create Campaign Failure',
  props<{ error: string }>()
);

// ============================================
// UPDATE CAMPAIGN
// ============================================

export const updateCampaign = createAction(
  '[Growth] Update Campaign',
  props<{ campaignId: string; data: UpdateCampaignRequest }>()
);

export const updateCampaignSuccess = createAction(
  '[Growth] Update Campaign Success',
  props<{ campaign: Campaign }>()
);

export const updateCampaignFailure = createAction(
  '[Growth] Update Campaign Failure',
  props<{ error: string }>()
);

// ============================================
// DELETE CAMPAIGN
// ============================================

export const deleteCampaign = createAction(
  '[Growth] Delete Campaign',
  props<{ campaignId: string }>()
);

export const deleteCampaignSuccess = createAction(
  '[Growth] Delete Campaign Success',
  props<{ campaignId: string }>()
);

export const deleteCampaignFailure = createAction(
  '[Growth] Delete Campaign Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD GROWTH INSIGHTS
// ============================================

export const loadGrowthInsights = createAction(
  '[Growth] Load Growth Insights',
  props<{ sellerId?: string; period?: string }>()
);

export const loadGrowthInsightsSuccess = createAction(
  '[Growth] Load Growth Insights Success',
  props<{ insights: GrowthInsights; stats: GrowthStats }>()
);

export const loadGrowthInsightsFailure = createAction(
  '[Growth] Load Growth Insights Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD GROWTH OPPORTUNITIES
// ============================================

export const loadGrowthOpportunities = createAction(
  '[Growth] Load Growth Opportunities',
  props<{ sellerId?: string }>()
);

export const loadGrowthOpportunitiesSuccess = createAction(
  '[Growth] Load Growth Opportunities Success',
  props<{ opportunities: GrowthOpportunity[] }>()
);

export const loadGrowthOpportunitiesFailure = createAction(
  '[Growth] Load Growth Opportunities Failure',
  props<{ error: string }>()
);

// ============================================
// BULK PROMOTE SELLERS
// ============================================

export const bulkPromoteSellers = createAction(
  '[Growth] Bulk Promote Sellers',
  props<{ data: BulkPromoteRequest }>()
);

export const bulkPromoteSellersSuccess = createAction(
  '[Growth] Bulk Promote Sellers Success',
  props<{ result: BulkPromoteResult }>()
);

export const bulkPromoteSellersFailure = createAction(
  '[Growth] Bulk Promote Sellers Failure',
  props<{ error: string }>()
);

// ============================================
// SET SELECTED
// ============================================

export const setSelectedFeaturedSeller = createAction(
  '[Growth] Set Selected Featured Seller',
  props<{ id: string | null }>()
);

export const setSelectedCampaign = createAction(
  '[Growth] Set Selected Campaign',
  props<{ campaignId: string | null }>()
);

// ============================================
// SET FILTERS
// ============================================

export const setFeaturedSellerFilters = createAction(
  '[Growth] Set Featured Seller Filters',
  props<{ filters: FeaturedSellerFilters }>()
);

export const setCampaignFilters = createAction(
  '[Growth] Set Campaign Filters',
  props<{ filters: CampaignFilters }>()
);

export const clearGrowthFilters = createAction(
  '[Growth] Clear Filters'
);

// ============================================
// CLEAR STATE
// ============================================

export const clearGrowthState = createAction(
  '[Growth] Clear State'
);

export const clearGrowthError = createAction(
  '[Growth] Clear Error'
);
