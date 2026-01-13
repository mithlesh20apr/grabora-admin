// ============================================
// GROWTH STATE SELECTORS
// Admin Growth NgRx Selectors
// ============================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  GrowthState,
  selectAllFeaturedSellers,
  selectFeaturedSellerEntities,
  selectAllCampaigns,
  selectCampaignEntities
} from './growth.reducer';
import { CampaignStatus } from '../../core/models/growth.model';

// ============================================
// FEATURE SELECTOR
// ============================================

export const selectGrowthState = createFeatureSelector<GrowthState>('growth');

// ============================================
// SUB-STATE SELECTORS
// ============================================

export const selectFeaturedSellersState = createSelector(
  selectGrowthState,
  (state) => state.featuredSellers
);

export const selectCampaignsState = createSelector(
  selectGrowthState,
  (state) => state.campaigns
);

export const selectBoostsState = createSelector(
  selectGrowthState,
  (state) => state.boosts
);

export const selectInsightsState = createSelector(
  selectGrowthState,
  (state) => state.insights
);

// ============================================
// FEATURED SELLER SELECTORS
// ============================================

export const selectFeaturedSellers = createSelector(
  selectFeaturedSellersState,
  selectAllFeaturedSellers
);

export const selectFeaturedSellerEntitiesMap = createSelector(
  selectFeaturedSellersState,
  selectFeaturedSellerEntities
);

export const selectFeaturedSellerPagination = createSelector(
  selectFeaturedSellersState,
  (state) => state.pagination
);

export const selectSelectedFeaturedSellerId = createSelector(
  selectFeaturedSellersState,
  (state) => state.selectedId
);

export const selectFeaturedSellerFilters = createSelector(
  selectFeaturedSellersState,
  (state) => state.filters
);

export const selectFeaturedSellerById = (id: string) =>
  createSelector(selectFeaturedSellerEntitiesMap, (entities) => entities[id]);

export const selectSelectedFeaturedSeller = createSelector(
  selectFeaturedSellerEntitiesMap,
  selectSelectedFeaturedSellerId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

// ============================================
// FEATURED SELLER COMPUTED SELECTORS
// ============================================

export const selectActiveFeaturedSellers = createSelector(
  selectFeaturedSellers,
  (sellers) => sellers.filter((s) => s.isActive)
);

export const selectFeaturedSellersCount = createSelector(
  selectFeaturedSellers,
  (sellers) => sellers.length
);

export const selectActiveFeaturedSellersCount = createSelector(
  selectActiveFeaturedSellers,
  (sellers) => sellers.length
);

export const selectFeaturedSellersByPosition = createSelector(
  selectFeaturedSellers,
  (sellers) => [...sellers].sort((a, b) => (a.position || 0) - (b.position || 0))
);

export const selectFeaturedSellersExpiringSoon = createSelector(
  selectFeaturedSellers,
  (sellers) => {
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return sellers.filter((s) => {
      if (!s.endDate) return false;
      const endDate = new Date(s.endDate);
      return endDate > now && endDate <= weekFromNow;
    });
  }
);

// ============================================
// CAMPAIGN SELECTORS
// ============================================

export const selectCampaigns = createSelector(
  selectCampaignsState,
  selectAllCampaigns
);

export const selectCampaignEntitiesMap = createSelector(
  selectCampaignsState,
  selectCampaignEntities
);

export const selectCampaignPagination = createSelector(
  selectCampaignsState,
  (state) => state.pagination
);

export const selectSelectedCampaignId = createSelector(
  selectCampaignsState,
  (state) => state.selectedId
);

export const selectCampaignFilters = createSelector(
  selectCampaignsState,
  (state) => state.filters
);

export const selectCampaignById = (campaignId: string) =>
  createSelector(selectCampaignEntitiesMap, (entities) => entities[campaignId]);

export const selectSelectedCampaign = createSelector(
  selectCampaignEntitiesMap,
  selectSelectedCampaignId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

// ============================================
// CAMPAIGN COMPUTED SELECTORS
// ============================================

export const selectCampaignsByStatus = (status: CampaignStatus) =>
  createSelector(selectCampaigns, (campaigns) =>
    campaigns.filter((c) => c.status === status)
  );

export const selectActiveCampaigns = createSelector(
  selectCampaigns,
  (campaigns) => campaigns.filter((c) => c.status === 'ACTIVE')
);

export const selectDraftCampaigns = createSelector(
  selectCampaigns,
  (campaigns) => campaigns.filter((c) => c.status === 'DRAFT')
);

export const selectScheduledCampaigns = createSelector(
  selectCampaigns,
  (campaigns) => campaigns.filter((c) => c.status === 'SCHEDULED')
);

export const selectCompletedCampaigns = createSelector(
  selectCampaigns,
  (campaigns) => campaigns.filter((c) => c.status === 'COMPLETED')
);

export const selectCampaignCountByStatus = createSelector(
  selectCampaigns,
  (campaigns) => {
    const counts: { [key: string]: number } = {};
    campaigns.forEach((campaign) => {
      counts[campaign.status] = (counts[campaign.status] || 0) + 1;
    });
    return counts;
  }
);

export const selectCampaignsWithSeller = (sellerId: string) =>
  createSelector(selectCampaigns, (campaigns) =>
    campaigns.filter((c) => c.sellerIds?.includes(sellerId))
  );

export const selectCampaignBudgetTotal = createSelector(
  selectActiveCampaigns,
  (campaigns) => campaigns.reduce((sum, c) => sum + (c.budget || 0), 0)
);

// ============================================
// BOOST SELECTORS
// ============================================

export const selectSellerBoosts = createSelector(
  selectBoostsState,
  (state) => state.sellerBoosts
);

export const selectBoostBySellerId = (sellerId: string) =>
  createSelector(selectSellerBoosts, (boosts) => boosts[sellerId]);

export const selectBoostedSellers = createSelector(
  selectSellerBoosts,
  (boosts) => Object.keys(boosts)
);

export const selectBoostedSellersCount = createSelector(
  selectBoostedSellers,
  (sellers) => sellers.length
);

// ============================================
// INSIGHTS SELECTORS
// ============================================

export const selectGrowthInsights = createSelector(
  selectInsightsState,
  (state) => state.insights
);

export const selectGrowthStats = createSelector(
  selectInsightsState,
  (state) => state.stats
);

export const selectGrowthOpportunities = createSelector(
  selectInsightsState,
  (state) => state.opportunities
);

export const selectHighPriorityOpportunities = createSelector(
  selectGrowthOpportunities,
  (opportunities) => opportunities.filter((o) => o.priority === 'HIGH')
);

export const selectOpportunitiesBySeller = (sellerId: string) =>
  createSelector(selectGrowthOpportunities, (opportunities) =>
    opportunities.filter((o) => o.sellerId === sellerId)
  );

// ============================================
// BULK OPERATIONS SELECTORS
// ============================================

export const selectLastBulkPromoteResult = createSelector(
  selectGrowthState,
  (state) => state.lastBulkPromoteResult
);

// ============================================
// LOADING AND ERROR SELECTORS
// ============================================

export const selectGrowthLoading = createSelector(
  selectGrowthState,
  (state) => state.loading
);

export const selectGrowthError = createSelector(
  selectGrowthState,
  (state) => state.error
);

export const selectGrowthHasError = createSelector(
  selectGrowthState,
  (state) => !!state.error
);

// ============================================
// COMBINED SELECTORS
// ============================================

export const selectGrowthOverview = createSelector(
  selectGrowthStats,
  selectActiveFeaturedSellersCount,
  selectActiveCampaigns,
  selectHighPriorityOpportunities,
  selectBoostedSellersCount,
  (stats, featuredCount, activeCampaigns, highPriorityOpportunities, boostedCount) => ({
    stats,
    featuredSellersCount: featuredCount,
    activeCampaignsCount: activeCampaigns.length,
    highPriorityOpportunitiesCount: highPriorityOpportunities.length,
    boostedSellersCount: boostedCount,
    totalActiveBudget: activeCampaigns.reduce((sum, c) => sum + (c.budget || 0), 0)
  })
);

export const selectSellerGrowthProfile = (sellerId: string) =>
  createSelector(
    selectFeaturedSellers,
    selectBoostBySellerId(sellerId),
    selectCampaignsWithSeller(sellerId),
    selectOpportunitiesBySeller(sellerId),
    (featuredSellers, boost, campaigns, opportunities) => {
      const isFeatured = featuredSellers.some((f) => f.sellerId === sellerId);
      const featuredData = featuredSellers.find((f) => f.sellerId === sellerId);
      return {
        isFeatured,
        featuredData,
        boost,
        campaigns,
        activeCampaigns: campaigns.filter((c) => c.status === 'ACTIVE'),
        opportunities,
        opportunitiesCount: opportunities.length
      };
    }
  );

// ============================================
// FILTER STATE SELECTORS
// ============================================

export const selectHasActiveFeaturedSellerFilters = createSelector(
  selectFeaturedSellerFilters,
  (filters) => Object.keys(filters).some((key) => (filters as any)[key] !== undefined)
);

export const selectHasActiveCampaignFilters = createSelector(
  selectCampaignFilters,
  (filters) => Object.keys(filters).some((key) => (filters as any)[key] !== undefined)
);

// ============================================
// EXPORT INDEX
// ============================================

export * from './growth.actions';
