// ============================================
// PERFORMANCE & BADGES MODELS
// Admin Performance Module - Part 6
// ============================================

import { Pagination, ApiResponse, SellerReference, SellerMetrics } from './seller.model';
export type { Pagination };

// Badge Types
export type BadgeType = 'fassured' | 'top_seller' | 'trusted_seller' | 'fast_shipper' | 'quality_seller' | 'new_seller' | 'verified_seller' | 'TOP_SELLER' | 'PREMIUM';
export type PerformanceGrade = 'excellent' | 'good' | 'average' | 'poor' | 'critical';

// Badge Interface
export interface Badge {
  _id?: string;
  id?: string; // Alias for _id
  type: BadgeType;
  name?: string;
  description?: string;
  isActive: boolean;
  sellerId: string;
  awardedAt: string;
  awardedBy?: string;
  expiresAt?: string;
  revokedAt?: string;
  revokedBy?: string;
  revokeReason?: string;
}

// Badge Definition Interface
export interface BadgeDefinition {
  type: BadgeType;
  name: string;
  description: string;
  icon?: string;
  color?: string;
  activeSellers: number;
  criteria?: {
    minOrders?: number;
    minRating?: number;
    maxCancellation?: number;
    maxReturn?: number;
    minResponseTime?: number;
  };
}

// Performance Grade Interface
export interface PerformanceGradeInfo {
  grade: PerformanceGrade;
  score: number;
  color: string;
  label?: string;
}

// Seller Performance Summary
export interface SellerPerformanceSummary {
  _id: string;
  sellerId: string;
  storeName: string;
  metrics: SellerMetrics;
  badges: Badge[];
  performanceGrade: PerformanceGradeInfo;
}

// Seller Performance Detail
export interface SellerPerformanceDetail {
  seller: SellerReference;
  grade: PerformanceGradeInfo;
  period: string;
  orders: {
    total: number;
    byStatus: {
      delivered: number;
      cancelled: number;
      returned: number;
      pending?: number;
      shipped?: number;
    };
    revenue: number;
    avgOrderValue: number;
    cancellationRate: string;
    returnRate: string;
  };
  reviews: {
    total: number;
    avgRating: string;
    distribution: {
      [key: string]: number;
    };
  };
  products: {
    total: number;
    active: number;
    outOfStock: number;
    flagged?: number;
  };
  badges: {
    current: Badge[];
    history: Badge[];
  };
}

// Leaderboard Entry Interface
export interface LeaderboardEntry {
  rank: number;
  seller: SellerReference;
  metrics: SellerMetrics;
  badges: Badge[];
  grade: PerformanceGradeInfo;
}

// Badge Award Result
export interface BadgeAwardResult {
  badge: Badge;
  seller: SellerReference & { badges?: Badge[] };
}

// Badge Revoke Result
export interface BadgeRevokeResult {
  badge: {
    badgeType: BadgeType;
    isActive: boolean;
    revokedAt: string;
  };
}

// Auto Award Summary
export interface AutoAwardSummary {
  awarded: number;
  alreadyHas: number;
  notEligible: number;
}

// Auto Award Result
export interface AutoAwardResult {
  sellerId: string;
  storeName: string;
  badge: BadgeType;
}

// Bulk Award Result
export interface BulkAwardResult {
  badgeType: BadgeType;
  totalProcessed: number;
  successCount: number;
  failedCount: number;
  results: {
    success: Array<{ sellerId: string; storeName: string }>;
    failed: Array<{ sellerId: string; reason: string }>;
  };
}

// ============================================
// REQUEST DTOs
// ============================================

// Performance List Filters
export interface PerformanceFilters {
  page?: number;
  limit?: number;
  grade?: PerformanceGrade;
  hasBadge?: BadgeType;
  minRating?: number;
  sortBy?: string;
  sortOrder?: number;
}

// Leaderboard Filters
export interface LeaderboardFilters {
  metric: 'rating' | 'orders' | 'revenue';
  limit?: number;
  period?: number; // days
}

// Award Badge Request
export interface AwardBadgeRequest {
  sellerId: string;
  badgeType: BadgeType;
  reason?: string;
  expiresAt?: string;
}

// Revoke Badge Request
export interface RevokeBadgeRequest {
  reason: string;
}

// Bulk Award Request
export interface BulkAwardBadgeRequest {
  sellerIds: string[];
  badgeType: BadgeType;
  reason?: string;
}

// Auto Award Request
export interface AutoAwardRequest {
  badgeType?: BadgeType;
}

// ============================================
// RESPONSE INTERFACES
// ============================================

// Performance List Response Data
export interface PerformanceListData {
  sellers: SellerPerformanceSummary[];
  pagination: Pagination;
}

// Performance Detail Response Data
export interface PerformanceDetailData {
  performance: SellerPerformanceDetail;
}

// Leaderboard Response Data
export interface LeaderboardData {
  metric: string;
  period: string;
  leaderboard: LeaderboardEntry[];
}

// Badges List Response Data
export interface BadgesListData {
  badges: BadgeDefinition[];
}

// Award Badge Response Data
export interface AwardBadgeData extends BadgeAwardResult {}

// Revoke Badge Response Data
export interface RevokeBadgeData extends BadgeRevokeResult {}

// Bulk Award Response Data
export interface BulkAwardData extends BulkAwardResult {}

// Auto Award Response Data
export interface AutoAwardData {
  criteria: {
    [key: string]: {
      minOrders?: number;
      minRating?: number;
      maxCancellation?: number;
    };
  };
  summary: AutoAwardSummary;
  results: {
    awarded: AutoAwardResult[];
  };
}

// ============================================
// TYPE ALIASES FOR RESPONSES
// ============================================

export type PerformanceListResponse = ApiResponse<PerformanceListData>;
export type PerformanceDetailResponse = ApiResponse<PerformanceDetailData>;
export type LeaderboardResponse = ApiResponse<LeaderboardData>;
export type BadgesListResponse = ApiResponse<BadgesListData>;
export type AwardBadgeResponse = ApiResponse<AwardBadgeData>;
export type RevokeBadgeResponse = ApiResponse<RevokeBadgeData>;
export type BulkAwardResponse = ApiResponse<BulkAwardData>;
export type AutoAwardResponse = ApiResponse<AutoAwardData>;
