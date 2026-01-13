// ============================================
// PERFORMANCE STATE ACTIONS
// Admin Performance NgRx Actions
// ============================================

import { createAction, props } from '@ngrx/store';
import {
  SellerPerformanceSummary,
  LeaderboardEntry,
  Badge,
  BadgeType,
  PerformanceFilters,
  LeaderboardFilters,
  AwardBadgeRequest,
  RevokeBadgeRequest,
  BulkAwardBadgeRequest,
  AutoAwardResult,
  Pagination
} from '../../core/models/performance.model';

// Type aliases
type SellerPerformance = SellerPerformanceSummary;
interface BadgeFilters {
  type?: string;
  sellerId?: string;
  isActive?: boolean;
}
interface PerformanceStats {
  totalSellers: number;
  avgRating: number;
  excellent: number;
  good: number;
  average: number;
  poor: number;
  critical: number;
}

// ============================================
// LOAD SELLERS PERFORMANCE
// ============================================

export const loadSellersPerformance = createAction(
  '[Performance] Load Sellers Performance',
  props<{ filters?: PerformanceFilters }>()
);

export const loadSellersPerformanceSuccess = createAction(
  '[Performance] Load Sellers Performance Success',
  props<{ performances: SellerPerformance[]; stats: PerformanceStats; pagination: Pagination }>()
);

export const loadSellersPerformanceFailure = createAction(
  '[Performance] Load Sellers Performance Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD SELLER PERFORMANCE BY ID
// ============================================

export const loadSellerPerformanceById = createAction(
  '[Performance] Load Seller Performance By ID',
  props<{ sellerId: string }>()
);

export const loadSellerPerformanceByIdSuccess = createAction(
  '[Performance] Load Seller Performance By ID Success',
  props<{ performance: SellerPerformance; seller: any; badges: Badge[] }>()
);

export const loadSellerPerformanceByIdFailure = createAction(
  '[Performance] Load Seller Performance By ID Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD LEADERBOARD
// ============================================

export const loadLeaderboard = createAction(
  '[Performance] Load Leaderboard',
  props<{ filters?: LeaderboardFilters }>()
);

export const loadLeaderboardSuccess = createAction(
  '[Performance] Load Leaderboard Success',
  props<{ entries: LeaderboardEntry[]; period: string; pagination: Pagination }>()
);

export const loadLeaderboardFailure = createAction(
  '[Performance] Load Leaderboard Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD BADGES
// ============================================

export const loadBadges = createAction(
  '[Performance] Load Badges',
  props<{ filters?: BadgeFilters }>()
);

export const loadBadgesSuccess = createAction(
  '[Performance] Load Badges Success',
  props<{ badges: Badge[]; pagination: Pagination }>()
);

export const loadBadgesFailure = createAction(
  '[Performance] Load Badges Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD BADGES BY SELLER
// ============================================

export const loadBadgesBySeller = createAction(
  '[Performance] Load Badges By Seller',
  props<{ sellerId: string }>()
);

export const loadBadgesBySellerSuccess = createAction(
  '[Performance] Load Badges By Seller Success',
  props<{ sellerId: string; badges: Badge[] }>()
);

export const loadBadgesBySellerFailure = createAction(
  '[Performance] Load Badges By Seller Failure',
  props<{ error: string }>()
);

// ============================================
// AWARD BADGE
// ============================================

export const awardBadge = createAction(
  '[Performance] Award Badge',
  props<{ data: AwardBadgeRequest }>()
);

export const awardBadgeSuccess = createAction(
  '[Performance] Award Badge Success',
  props<{ badge: Badge }>()
);

export const awardBadgeFailure = createAction(
  '[Performance] Award Badge Failure',
  props<{ error: string }>()
);

// ============================================
// REVOKE BADGE
// ============================================

export const revokeBadge = createAction(
  '[Performance] Revoke Badge',
  props<{ badgeId: string; data: RevokeBadgeRequest }>()
);

export const revokeBadgeSuccess = createAction(
  '[Performance] Revoke Badge Success',
  props<{ badgeId: string }>()
);

export const revokeBadgeFailure = createAction(
  '[Performance] Revoke Badge Failure',
  props<{ error: string }>()
);

// ============================================
// BULK AWARD BADGES
// ============================================

export const bulkAwardBadges = createAction(
  '[Performance] Bulk Award Badges',
  props<{ data: BulkAwardBadgeRequest }>()
);

export const bulkAwardBadgesSuccess = createAction(
  '[Performance] Bulk Award Badges Success',
  props<{ badges: Badge[]; awardedCount: number }>()
);

export const bulkAwardBadgesFailure = createAction(
  '[Performance] Bulk Award Badges Failure',
  props<{ error: string }>()
);

// ============================================
// AUTO AWARD BADGES
// ============================================

export const autoAwardBadges = createAction(
  '[Performance] Auto Award Badges'
);

export const autoAwardBadgesSuccess = createAction(
  '[Performance] Auto Award Badges Success',
  props<{ result: AutoAwardResult }>()
);

export const autoAwardBadgesFailure = createAction(
  '[Performance] Auto Award Badges Failure',
  props<{ error: string }>()
);

// ============================================
// SET SELECTED
// ============================================

export const setSelectedSeller = createAction(
  '[Performance] Set Selected Seller',
  props<{ sellerId: string | null }>()
);

export const setSelectedBadge = createAction(
  '[Performance] Set Selected Badge',
  props<{ badgeId: string | null }>()
);

// ============================================
// SET FILTERS
// ============================================

export const setPerformanceFilters = createAction(
  '[Performance] Set Performance Filters',
  props<{ filters: PerformanceFilters }>()
);

export const setLeaderboardFilters = createAction(
  '[Performance] Set Leaderboard Filters',
  props<{ filters: LeaderboardFilters }>()
);

export const setBadgeFilters = createAction(
  '[Performance] Set Badge Filters',
  props<{ filters: BadgeFilters }>()
);

export const clearPerformanceFilters = createAction(
  '[Performance] Clear Filters'
);

// ============================================
// CLEAR STATE
// ============================================

export const clearPerformanceState = createAction(
  '[Performance] Clear State'
);

export const clearPerformanceError = createAction(
  '[Performance] Clear Error'
);
