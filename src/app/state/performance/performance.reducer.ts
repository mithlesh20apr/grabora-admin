// ============================================
// PERFORMANCE STATE REDUCER
// Admin Performance NgRx Reducer
// ============================================

import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import {
  SellerPerformanceSummary,
  LeaderboardEntry,
  Badge,
  PerformanceFilters,
  LeaderboardFilters,
  AutoAwardResult,
  Pagination
} from '../../core/models/performance.model';
import * as PerformanceActions from './performance.actions';

// Type alias for SellerPerformance
type SellerPerformance = SellerPerformanceSummary;

// Type alias for performance stats
interface PerformanceStats {
  totalSellers: number;
  avgRating: number;
  excellent: number;
  good: number;
  average: number;
  poor: number;
  critical: number;
}

// Type alias for badge filters
interface BadgeFilters {
  type?: string;
  sellerId?: string;
  isActive?: boolean;
}

// ============================================
// SELLER PERFORMANCE STATE
// ============================================

export interface SellerPerformanceState extends EntityState<SellerPerformance> {
  stats: PerformanceStats | null;
  selectedSellerId: string | null;
  selectedPerformanceDetail: {
    performance: SellerPerformance;
    seller: any;
    badges: Badge[];
  } | null;
  filters: PerformanceFilters;
  pagination: Pagination | null;
}

export const sellerPerformanceAdapter: EntityAdapter<SellerPerformance> = createEntityAdapter<SellerPerformance>({
  selectId: (performance: SellerPerformance) => performance._id || performance.sellerId || '',
  sortComparer: (a, b) => (b.performanceGrade?.score || 0) - (a.performanceGrade?.score || 0)
});

export const initialSellerPerformanceState: SellerPerformanceState = sellerPerformanceAdapter.getInitialState({
  stats: null,
  selectedSellerId: null,
  selectedPerformanceDetail: null,
  filters: {},
  pagination: null
});

// ============================================
// LEADERBOARD STATE
// ============================================

export interface LeaderboardState extends EntityState<LeaderboardEntry> {
  period: string;
  filters: LeaderboardFilters;
  pagination: Pagination | null;
}

export const leaderboardAdapter: EntityAdapter<LeaderboardEntry> = createEntityAdapter<LeaderboardEntry>({
  selectId: (entry: LeaderboardEntry) => entry.seller?._id || entry.seller?.sellerId || String(entry.rank),
  sortComparer: (a, b) => a.rank - b.rank
});

export const initialLeaderboardState: LeaderboardState = leaderboardAdapter.getInitialState({
  period: 'monthly',
  filters: { metric: 'rating' },
  pagination: null
});

// ============================================
// BADGE STATE
// ============================================

export interface BadgeState extends EntityState<Badge> {
  sellerBadges: { [sellerId: string]: Badge[] };
  selectedBadgeId: string | null;
  filters: BadgeFilters;
  pagination: Pagination | null;
  lastAutoAwardResult: AutoAwardResult | null;
}

export const badgeAdapter: EntityAdapter<Badge> = createEntityAdapter<Badge>({
  selectId: (badge: Badge) => badge._id || badge.id || badge.sellerId || '',
  sortComparer: (a, b) => new Date(b.awardedAt || 0).getTime() - new Date(a.awardedAt || 0).getTime()
});

export const initialBadgeState: BadgeState = badgeAdapter.getInitialState({
  sellerBadges: {},
  selectedBadgeId: null,
  filters: {},
  pagination: null,
  lastAutoAwardResult: null
});

// ============================================
// COMBINED PERFORMANCE STATE
// ============================================

export interface PerformanceState {
  sellerPerformance: SellerPerformanceState;
  leaderboard: LeaderboardState;
  badges: BadgeState;
  loading: boolean;
  error: string | null;
}

export const initialPerformanceState: PerformanceState = {
  sellerPerformance: initialSellerPerformanceState,
  leaderboard: initialLeaderboardState,
  badges: initialBadgeState,
  loading: false,
  error: null
};

// ============================================
// REDUCER
// ============================================

export const performanceReducer = createReducer(
  initialPerformanceState,

  // ----------------------------------------
  // LOAD SELLERS PERFORMANCE
  // ----------------------------------------
  on(PerformanceActions.loadSellersPerformance, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PerformanceActions.loadSellersPerformanceSuccess, (state, { performances, stats, pagination }) => ({
    ...state,
    sellerPerformance: sellerPerformanceAdapter.setAll(performances, {
      ...state.sellerPerformance,
      stats,
      pagination
    }),
    loading: false
  })),

  on(PerformanceActions.loadSellersPerformanceFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD SELLER PERFORMANCE BY ID
  // ----------------------------------------
  on(PerformanceActions.loadSellerPerformanceById, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PerformanceActions.loadSellerPerformanceByIdSuccess, (state, { performance, seller, badges }) => ({
    ...state,
    sellerPerformance: {
      ...state.sellerPerformance,
      selectedPerformanceDetail: { performance, seller, badges }
    },
    loading: false
  })),

  on(PerformanceActions.loadSellerPerformanceByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD LEADERBOARD
  // ----------------------------------------
  on(PerformanceActions.loadLeaderboard, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PerformanceActions.loadLeaderboardSuccess, (state, { entries, period, pagination }) => ({
    ...state,
    leaderboard: leaderboardAdapter.setAll(entries, {
      ...state.leaderboard,
      period,
      pagination
    }),
    loading: false
  })),

  on(PerformanceActions.loadLeaderboardFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD BADGES
  // ----------------------------------------
  on(PerformanceActions.loadBadges, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PerformanceActions.loadBadgesSuccess, (state, { badges, pagination }) => ({
    ...state,
    badges: badgeAdapter.setAll(badges, {
      ...state.badges,
      pagination
    }),
    loading: false
  })),

  on(PerformanceActions.loadBadgesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD BADGES BY SELLER
  // ----------------------------------------
  on(PerformanceActions.loadBadgesBySeller, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PerformanceActions.loadBadgesBySellerSuccess, (state, { sellerId, badges }) => ({
    ...state,
    badges: {
      ...state.badges,
      sellerBadges: {
        ...state.badges.sellerBadges,
        [sellerId]: badges
      }
    },
    loading: false
  })),

  on(PerformanceActions.loadBadgesBySellerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // AWARD BADGE
  // ----------------------------------------
  on(PerformanceActions.awardBadge, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PerformanceActions.awardBadgeSuccess, (state, { badge }) => ({
    ...state,
    badges: badgeAdapter.addOne(badge, {
      ...state.badges,
      sellerBadges: {
        ...state.badges.sellerBadges,
        [badge.sellerId]: [
          ...(state.badges.sellerBadges[badge.sellerId] || []),
          badge
        ]
      }
    }),
    loading: false
  })),

  on(PerformanceActions.awardBadgeFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // REVOKE BADGE
  // ----------------------------------------
  on(PerformanceActions.revokeBadge, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PerformanceActions.revokeBadgeSuccess, (state, { badgeId }) => {
    const badge = state.badges.entities[badgeId];
    const sellerId = badge?.sellerId;
    
    return {
      ...state,
      badges: badgeAdapter.removeOne(badgeId, {
        ...state.badges,
        sellerBadges: sellerId ? {
          ...state.badges.sellerBadges,
          [sellerId]: (state.badges.sellerBadges[sellerId] || []).filter(b => b.id !== badgeId)
        } : state.badges.sellerBadges
      }),
      loading: false
    };
  }),

  on(PerformanceActions.revokeBadgeFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // BULK AWARD BADGES
  // ----------------------------------------
  on(PerformanceActions.bulkAwardBadges, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PerformanceActions.bulkAwardBadgesSuccess, (state, { badges }) => ({
    ...state,
    badges: badgeAdapter.addMany(badges, state.badges),
    loading: false
  })),

  on(PerformanceActions.bulkAwardBadgesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // AUTO AWARD BADGES
  // ----------------------------------------
  on(PerformanceActions.autoAwardBadges, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PerformanceActions.autoAwardBadgesSuccess, (state, { result }) => ({
    ...state,
    badges: {
      ...state.badges,
      lastAutoAwardResult: result
    },
    loading: false
  })),

  on(PerformanceActions.autoAwardBadgesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // SET SELECTED
  // ----------------------------------------
  on(PerformanceActions.setSelectedSeller, (state, { sellerId }) => ({
    ...state,
    sellerPerformance: {
      ...state.sellerPerformance,
      selectedSellerId: sellerId
    }
  })),

  on(PerformanceActions.setSelectedBadge, (state, { badgeId }) => ({
    ...state,
    badges: {
      ...state.badges,
      selectedBadgeId: badgeId
    }
  })),

  // ----------------------------------------
  // SET FILTERS
  // ----------------------------------------
  on(PerformanceActions.setPerformanceFilters, (state, { filters }) => ({
    ...state,
    sellerPerformance: {
      ...state.sellerPerformance,
      filters
    }
  })),

  on(PerformanceActions.setLeaderboardFilters, (state, { filters }) => ({
    ...state,
    leaderboard: {
      ...state.leaderboard,
      filters
    }
  })),

  on(PerformanceActions.setBadgeFilters, (state, { filters }) => ({
    ...state,
    badges: {
      ...state.badges,
      filters
    }
  })),

  on(PerformanceActions.clearPerformanceFilters, (state) => ({
    ...state,
    sellerPerformance: {
      ...state.sellerPerformance,
      filters: {}
    },
    leaderboard: {
      ...state.leaderboard,
      filters: { metric: 'rating' as const }
    },
    badges: {
      ...state.badges,
      filters: {}
    }
  })),

  // ----------------------------------------
  // CLEAR STATE
  // ----------------------------------------
  on(PerformanceActions.clearPerformanceState, () => initialPerformanceState),

  on(PerformanceActions.clearPerformanceError, (state) => ({
    ...state,
    error: null
  }))
);

// ============================================
// ADAPTER SELECTORS
// ============================================

export const {
  selectIds: selectPerformanceIds,
  selectEntities: selectPerformanceEntities,
  selectAll: selectAllPerformances,
  selectTotal: selectTotalPerformances
} = sellerPerformanceAdapter.getSelectors();

export const {
  selectIds: selectLeaderboardIds,
  selectEntities: selectLeaderboardEntities,
  selectAll: selectAllLeaderboardEntries,
  selectTotal: selectTotalLeaderboardEntries
} = leaderboardAdapter.getSelectors();

export const {
  selectIds: selectBadgeIds,
  selectEntities: selectBadgeEntities,
  selectAll: selectAllBadges,
  selectTotal: selectTotalBadges
} = badgeAdapter.getSelectors();
