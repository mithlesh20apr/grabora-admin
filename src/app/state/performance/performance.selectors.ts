// ============================================
// PERFORMANCE STATE SELECTORS
// Admin Performance NgRx Selectors
// ============================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  PerformanceState,
  selectAllPerformances,
  selectPerformanceEntities,
  selectAllLeaderboardEntries,
  selectLeaderboardEntities,
  selectAllBadges,
  selectBadgeEntities
} from './performance.reducer';
import { BadgeType } from '../../core/models/performance.model';

// ============================================
// FEATURE SELECTOR
// ============================================

export const selectPerformanceState = createFeatureSelector<PerformanceState>('performance');

// ============================================
// SUB-STATE SELECTORS
// ============================================

export const selectSellerPerformanceState = createSelector(
  selectPerformanceState,
  (state) => state.sellerPerformance
);

export const selectLeaderboardState = createSelector(
  selectPerformanceState,
  (state) => state.leaderboard
);

export const selectBadgesState = createSelector(
  selectPerformanceState,
  (state) => state.badges
);

// ============================================
// SELLER PERFORMANCE SELECTORS
// ============================================

export const selectSellersPerformance = createSelector(
  selectSellerPerformanceState,
  selectAllPerformances
);

export const selectPerformanceEntitiesMap = createSelector(
  selectSellerPerformanceState,
  selectPerformanceEntities
);

export const selectPerformanceStats = createSelector(
  selectSellerPerformanceState,
  (state) => state.stats
);

export const selectPerformancePagination = createSelector(
  selectSellerPerformanceState,
  (state) => state.pagination
);

export const selectSelectedPerformanceSellerId = createSelector(
  selectSellerPerformanceState,
  (state) => state.selectedSellerId
);

export const selectSelectedPerformanceDetail = createSelector(
  selectSellerPerformanceState,
  (state) => state.selectedPerformanceDetail
);

export const selectPerformanceFilters = createSelector(
  selectSellerPerformanceState,
  (state) => state.filters
);

export const selectPerformanceBySellerId = (sellerId: string) =>
  createSelector(selectPerformanceEntitiesMap, (entities) => entities[sellerId]);

export const selectSelectedSellerPerformance = createSelector(
  selectPerformanceEntitiesMap,
  selectSelectedPerformanceSellerId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

// ============================================
// PERFORMANCE COMPUTED SELECTORS
// ============================================

export const selectTopPerformers = createSelector(
  selectSellersPerformance,
  (performances) => performances.filter((p) => (p.performanceGrade?.score || 0) >= 4.5)
);

export const selectUnderPerformers = createSelector(
  selectSellersPerformance,
  (performances) => performances.filter((p) => (p.performanceGrade?.score || 0) < 3.0)
);

export const selectPerformanceByGrade = (grade: string) =>
  createSelector(selectSellersPerformance, (performances) =>
    performances.filter((p) => p.performanceGrade?.grade === grade)
  );

export const selectAveragePerformanceScore = createSelector(
  selectSellersPerformance,
  (performances) => {
    if (performances.length === 0) return 0;
    const total = performances.reduce((sum, p) => sum + (p.performanceGrade?.score || 0), 0);
    return total / performances.length;
  }
);

// ============================================
// LEADERBOARD SELECTORS
// ============================================

export const selectLeaderboard = createSelector(
  selectLeaderboardState,
  selectAllLeaderboardEntries
);

export const selectLeaderboardEntitiesMap = createSelector(
  selectLeaderboardState,
  selectLeaderboardEntities
);

export const selectLeaderboardPeriod = createSelector(
  selectLeaderboardState,
  (state) => state.period
);

export const selectLeaderboardPagination = createSelector(
  selectLeaderboardState,
  (state) => state.pagination
);

export const selectLeaderboardFilters = createSelector(
  selectLeaderboardState,
  (state) => state.filters
);

export const selectLeaderboardEntry = (sellerId: string) =>
  createSelector(selectLeaderboardEntitiesMap, (entities) => entities[sellerId]);

// ============================================
// LEADERBOARD COMPUTED SELECTORS
// ============================================

export const selectTop10Sellers = createSelector(
  selectLeaderboard,
  (entries) => entries.slice(0, 10)
);

export const selectTop3Sellers = createSelector(
  selectLeaderboard,
  (entries) => entries.slice(0, 3)
);

export const selectLeaderboardRankRange = (minRank: number, maxRank: number) =>
  createSelector(selectLeaderboard, (entries) =>
    entries.filter((e) => e.rank >= minRank && e.rank <= maxRank)
  );

// ============================================
// BADGE SELECTORS
// ============================================

export const selectBadges = createSelector(
  selectBadgesState,
  selectAllBadges
);

export const selectBadgeEntitiesMap = createSelector(
  selectBadgesState,
  selectBadgeEntities
);

export const selectBadgePagination = createSelector(
  selectBadgesState,
  (state) => state.pagination
);

export const selectSelectedBadgeId = createSelector(
  selectBadgesState,
  (state) => state.selectedBadgeId
);

export const selectBadgeFilters = createSelector(
  selectBadgesState,
  (state) => state.filters
);

export const selectSellerBadgesMap = createSelector(
  selectBadgesState,
  (state) => state.sellerBadges
);

export const selectLastAutoAwardResult = createSelector(
  selectBadgesState,
  (state) => state.lastAutoAwardResult
);

export const selectBadgeById = (badgeId: string) =>
  createSelector(selectBadgeEntitiesMap, (entities) => entities[badgeId]);

export const selectSelectedBadge = createSelector(
  selectBadgeEntitiesMap,
  selectSelectedBadgeId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectBadgesBySeller = (sellerId: string) =>
  createSelector(selectSellerBadgesMap, (sellerBadges) => sellerBadges[sellerId] || []);

// ============================================
// BADGE COMPUTED SELECTORS
// ============================================

export const selectBadgesByType = (type: BadgeType) =>
  createSelector(selectBadges, (badges) => badges.filter((b) => b.type === type));

export const selectActiveBadges = createSelector(
  selectBadges,
  (badges) => badges.filter((b) => b.isActive)
);

export const selectExpiredBadges = createSelector(
  selectBadges,
  (badges) => badges.filter((b) => b.expiresAt && new Date(b.expiresAt) < new Date())
);

export const selectBadgeCountByType = createSelector(
  selectBadges,
  (badges) => {
    const counts: { [key: string]: number } = {};
    badges.forEach((badge) => {
      counts[badge.type] = (counts[badge.type] || 0) + 1;
    });
    return counts;
  }
);

export const selectSellerBadgeCount = (sellerId: string) =>
  createSelector(selectBadgesBySeller(sellerId), (badges) => badges.length);

export const selectSellersWithBadgeType = (type: BadgeType) =>
  createSelector(selectBadges, (badges) =>
    [...new Set(badges.filter((b) => b.type === type).map((b) => b.sellerId))]
  );

// ============================================
// LOADING AND ERROR SELECTORS
// ============================================

export const selectPerformanceLoading = createSelector(
  selectPerformanceState,
  (state) => state.loading
);

export const selectPerformanceError = createSelector(
  selectPerformanceState,
  (state) => state.error
);

export const selectPerformanceHasError = createSelector(
  selectPerformanceState,
  (state) => !!state.error
);

// ============================================
// COMBINED SELECTORS
// ============================================

export const selectPerformanceOverview = createSelector(
  selectPerformanceStats,
  selectTop10Sellers,
  selectBadgeCountByType,
  selectLastAutoAwardResult,
  (stats, topSellers, badgeCounts, lastAutoAward) => ({
    stats,
    topSellers,
    badgeCounts,
    lastAutoAward
  })
);

export const selectSellerFullPerformance = (sellerId: string) =>
  createSelector(
    selectPerformanceBySellerId(sellerId),
    selectBadgesBySeller(sellerId),
    selectLeaderboardEntry(sellerId),
    (performance, badges, leaderboardEntry) => ({
      performance,
      badges,
      leaderboardEntry,
      badgeCount: badges.length,
      hasPremiumBadge: badges.some((b) => b.type === 'TOP_SELLER' || b.type === 'PREMIUM')
    })
  );

// ============================================
// FILTER STATE SELECTORS
// ============================================

export const selectHasActivePerformanceFilters = createSelector(
  selectPerformanceFilters,
  (filters) => Object.keys(filters).some((key) => (filters as any)[key] !== undefined)
);

export const selectHasActiveLeaderboardFilters = createSelector(
  selectLeaderboardFilters,
  (filters) => Object.keys(filters).some((key) => (filters as any)[key] !== undefined)
);

export const selectHasActiveBadgeFilters = createSelector(
  selectBadgeFilters,
  (filters) => Object.keys(filters).some((key) => (filters as any)[key] !== undefined)
);

// ============================================
// EXPORT INDEX
// ============================================

export * from './performance.actions';
