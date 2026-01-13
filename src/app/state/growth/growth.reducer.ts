// ============================================
// GROWTH STATE REDUCER
// Admin Growth NgRx Reducer
// ============================================

import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import {
  FeaturedSeller,
  Campaign,
  BoostConfig,
  GrowthStats,
  GrowthInsights,
  GrowthOpportunity,
  FeaturedSellerFilters,
  CampaignFilters,
  BulkPromoteResult,
  Pagination
} from '../../core/models/growth.model';
import * as GrowthActions from './growth.actions';

// ============================================
// FEATURED SELLER STATE
// ============================================

export interface FeaturedSellerState extends EntityState<FeaturedSeller> {
  selectedId: string | null;
  filters: FeaturedSellerFilters;
  pagination: Pagination | null;
}

export const featuredSellerAdapter: EntityAdapter<FeaturedSeller> = createEntityAdapter<FeaturedSeller>({
  selectId: (featured: FeaturedSeller) => featured._id || featured.id || featured.sellerId,
  sortComparer: (a, b) => (a.position || 0) - (b.position || 0)
});

export const initialFeaturedSellerState: FeaturedSellerState = featuredSellerAdapter.getInitialState({
  selectedId: null,
  filters: {},
  pagination: null
});

// ============================================
// CAMPAIGN STATE
// ============================================

export interface CampaignState extends EntityState<Campaign> {
  selectedId: string | null;
  filters: CampaignFilters;
  pagination: Pagination | null;
}

export const campaignAdapter: EntityAdapter<Campaign> = createEntityAdapter<Campaign>({
  selectId: (campaign: Campaign) => campaign._id || campaign.id || campaign.campaignId,
  sortComparer: (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
});

export const initialCampaignState: CampaignState = campaignAdapter.getInitialState({
  selectedId: null,
  filters: {},
  pagination: null
});

// ============================================
// BOOST STATE
// ============================================

export interface BoostState {
  sellerBoosts: { [sellerId: string]: BoostConfig };
}

export const initialBoostState: BoostState = {
  sellerBoosts: {}
};

// ============================================
// INSIGHTS STATE
// ============================================

export interface InsightsState {
  insights: GrowthInsights | null;
  stats: GrowthStats | null;
  opportunities: GrowthOpportunity[];
}

export const initialInsightsState: InsightsState = {
  insights: null,
  stats: null,
  opportunities: []
};

// ============================================
// COMBINED GROWTH STATE
// ============================================

export interface GrowthState {
  featuredSellers: FeaturedSellerState;
  campaigns: CampaignState;
  boosts: BoostState;
  insights: InsightsState;
  lastBulkPromoteResult: BulkPromoteResult | null;
  loading: boolean;
  error: string | null;
}

export const initialGrowthState: GrowthState = {
  featuredSellers: initialFeaturedSellerState,
  campaigns: initialCampaignState,
  boosts: initialBoostState,
  insights: initialInsightsState,
  lastBulkPromoteResult: null,
  loading: false,
  error: null
};

// ============================================
// REDUCER
// ============================================

export const growthReducer = createReducer(
  initialGrowthState,

  // ----------------------------------------
  // LOAD FEATURED SELLERS
  // ----------------------------------------
  on(GrowthActions.loadFeaturedSellers, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.loadFeaturedSellersSuccess, (state, { featuredSellers, pagination }) => ({
    ...state,
    featuredSellers: featuredSellerAdapter.setAll(featuredSellers, {
      ...state.featuredSellers,
      pagination
    }),
    loading: false
  })),

  on(GrowthActions.loadFeaturedSellersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // FEATURE SELLER
  // ----------------------------------------
  on(GrowthActions.featureSeller, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.featureSellerSuccess, (state, { featuredSeller }) => ({
    ...state,
    featuredSellers: featuredSellerAdapter.addOne(featuredSeller, state.featuredSellers),
    loading: false
  })),

  on(GrowthActions.featureSellerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // REMOVE FEATURED SELLER
  // ----------------------------------------
  on(GrowthActions.removeFeaturedSeller, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.removeFeaturedSellerSuccess, (state, { id }) => ({
    ...state,
    featuredSellers: featuredSellerAdapter.removeOne(id, state.featuredSellers),
    loading: false
  })),

  on(GrowthActions.removeFeaturedSellerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // UPDATE FEATURED SELLER
  // ----------------------------------------
  on(GrowthActions.updateFeaturedSeller, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.updateFeaturedSellerSuccess, (state, { featuredSeller }) => ({
    ...state,
    featuredSellers: featuredSellerAdapter.updateOne(
      {
        id: featuredSeller._id || featuredSeller.id || featuredSeller.sellerId,
        changes: featuredSeller
      },
      state.featuredSellers
    ),
    loading: false
  })),

  on(GrowthActions.updateFeaturedSellerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // BOOST SELLER
  // ----------------------------------------
  on(GrowthActions.boostSeller, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.boostSellerSuccess, (state, { sellerId, boost }) => ({
    ...state,
    boosts: {
      ...state.boosts,
      sellerBoosts: {
        ...state.boosts.sellerBoosts,
        [sellerId]: boost
      }
    },
    loading: false
  })),

  on(GrowthActions.boostSellerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD CAMPAIGNS
  // ----------------------------------------
  on(GrowthActions.loadCampaigns, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.loadCampaignsSuccess, (state, { campaigns, pagination }) => ({
    ...state,
    campaigns: campaignAdapter.setAll(campaigns, {
      ...state.campaigns,
      pagination
    }),
    loading: false
  })),

  on(GrowthActions.loadCampaignsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD CAMPAIGN BY ID
  // ----------------------------------------
  on(GrowthActions.loadCampaignById, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.loadCampaignByIdSuccess, (state, { campaign }) => ({
    ...state,
    campaigns: campaignAdapter.upsertOne(campaign, state.campaigns),
    loading: false
  })),

  on(GrowthActions.loadCampaignByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // CREATE CAMPAIGN
  // ----------------------------------------
  on(GrowthActions.createCampaign, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.createCampaignSuccess, (state, { campaign }) => ({
    ...state,
    campaigns: campaignAdapter.addOne(campaign, state.campaigns),
    loading: false
  })),

  on(GrowthActions.createCampaignFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // UPDATE CAMPAIGN
  // ----------------------------------------
  on(GrowthActions.updateCampaign, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.updateCampaignSuccess, (state, { campaign }) => ({
    ...state,
    campaigns: campaignAdapter.updateOne(
      {
        id: campaign._id || campaign.id || campaign.campaignId,
        changes: campaign
      },
      state.campaigns
    ),
    loading: false
  })),

  on(GrowthActions.updateCampaignFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // DELETE CAMPAIGN
  // ----------------------------------------
  on(GrowthActions.deleteCampaign, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.deleteCampaignSuccess, (state, { campaignId }) => ({
    ...state,
    campaigns: campaignAdapter.removeOne(campaignId, state.campaigns),
    loading: false
  })),

  on(GrowthActions.deleteCampaignFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD GROWTH INSIGHTS
  // ----------------------------------------
  on(GrowthActions.loadGrowthInsights, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.loadGrowthInsightsSuccess, (state, { insights, stats }) => ({
    ...state,
    insights: {
      ...state.insights,
      insights,
      stats
    },
    loading: false
  })),

  on(GrowthActions.loadGrowthInsightsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD GROWTH OPPORTUNITIES
  // ----------------------------------------
  on(GrowthActions.loadGrowthOpportunities, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.loadGrowthOpportunitiesSuccess, (state, { opportunities }) => ({
    ...state,
    insights: {
      ...state.insights,
      opportunities
    },
    loading: false
  })),

  on(GrowthActions.loadGrowthOpportunitiesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // BULK PROMOTE SELLERS
  // ----------------------------------------
  on(GrowthActions.bulkPromoteSellers, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(GrowthActions.bulkPromoteSellersSuccess, (state, { result }) => ({
    ...state,
    lastBulkPromoteResult: result,
    loading: false
  })),

  on(GrowthActions.bulkPromoteSellersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // SET SELECTED
  // ----------------------------------------
  on(GrowthActions.setSelectedFeaturedSeller, (state, { id }) => ({
    ...state,
    featuredSellers: {
      ...state.featuredSellers,
      selectedId: id
    }
  })),

  on(GrowthActions.setSelectedCampaign, (state, { campaignId }) => ({
    ...state,
    campaigns: {
      ...state.campaigns,
      selectedId: campaignId
    }
  })),

  // ----------------------------------------
  // SET FILTERS
  // ----------------------------------------
  on(GrowthActions.setFeaturedSellerFilters, (state, { filters }) => ({
    ...state,
    featuredSellers: {
      ...state.featuredSellers,
      filters
    }
  })),

  on(GrowthActions.setCampaignFilters, (state, { filters }) => ({
    ...state,
    campaigns: {
      ...state.campaigns,
      filters
    }
  })),

  on(GrowthActions.clearGrowthFilters, (state) => ({
    ...state,
    featuredSellers: {
      ...state.featuredSellers,
      filters: {}
    },
    campaigns: {
      ...state.campaigns,
      filters: {}
    }
  })),

  // ----------------------------------------
  // CLEAR STATE
  // ----------------------------------------
  on(GrowthActions.clearGrowthState, () => initialGrowthState),

  on(GrowthActions.clearGrowthError, (state) => ({
    ...state,
    error: null
  }))
);

// ============================================
// ADAPTER SELECTORS
// ============================================

export const {
  selectIds: selectFeaturedSellerIds,
  selectEntities: selectFeaturedSellerEntities,
  selectAll: selectAllFeaturedSellers,
  selectTotal: selectTotalFeaturedSellers
} = featuredSellerAdapter.getSelectors();

export const {
  selectIds: selectCampaignIds,
  selectEntities: selectCampaignEntities,
  selectAll: selectAllCampaigns,
  selectTotal: selectTotalCampaigns
} = campaignAdapter.getSelectors();
