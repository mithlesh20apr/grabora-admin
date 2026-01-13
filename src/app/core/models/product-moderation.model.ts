// ============================================
// PRODUCT MODERATION MODELS
// Admin Product Module - Part 3
// ============================================

import { Pagination, ApiResponse, SellerReference } from './seller.model';
export type { Pagination };

// Product Status Types
export type ProductStatus = 'pending' | 'active' | 'rejected' | 'flagged';
export type ModerationStatus = 'pending' | 'approved' | 'rejected';
export type FlagType = 'price_anomaly' | 'policy_violation' | 'counterfeit' | 'quality_issue';
export type AnomalyType = 'below_threshold' | 'above_threshold' | 'suspicious_pattern';

// Admin Product Interface
export interface AdminProduct {
  _id: string;
  name: string;
  sku: string;
  price: number;
  mrp?: number;
  status: ProductStatus;
  sellerId: SellerReference;
  moderationStatus: ModerationStatus;
  category?: string;
  categoryName?: string;
  images?: string[];
  description?: string;
  isFlagged?: boolean;
  flagReason?: string;
  flagType?: FlagType;
  flaggedAt?: string;
  flaggedBy?: string;
  rejectionReason?: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectedAt?: string;
  rejectedBy?: string;
  createdAt: string;
  updatedAt?: string;
}

// Product Summary (for lists)
export interface AdminProductSummary {
  _id: string;
  name: string;
  sku: string;
  price: number;
  status: ProductStatus;
  sellerId: SellerReference;
  moderationStatus: ModerationStatus;
  createdAt: string;
}

// Price Anomaly Interface
export interface PriceAnomaly {
  product: {
    _id: string;
    name: string;
    sku?: string;
    price: number;
  };
  seller: SellerReference;
  anomalyType: AnomalyType;
  avgCategoryPrice: number;
  deviation: number;
  category?: string;
  flaggedAt?: string;
}

// Product Stats Interface
export interface ProductStats {
  total: number;
  byStatus: {
    active: number;
    pending: number;
    rejected: number;
    flagged: number;
  };
  byCategory: Array<{
    _id: string;
    count: number;
    categoryName?: string;
  }>;
  pendingModeration: number;
  flagged: number;
}

// Bulk Operation Result
export interface BulkOperationResult {
  totalProcessed: number;
  successCount: number;
  failedCount: number;
  results: {
    success: Array<{ _id: string; name?: string }>;
    failed: Array<{ _id: string; reason: string }>;
  };
}

// ============================================
// REQUEST DTOs
// ============================================

// Product List Filters
export interface AdminProductFilters {
  page?: number;
  limit?: number;
  sellerId?: string;
  status?: ProductStatus;
  moderationStatus?: ModerationStatus;
  search?: string;
  sortBy?: string;
  sortOrder?: number;
  isFlagged?: boolean;
}

// Approve Product Request
export interface ApproveProductRequest {
  remarks?: string;
}

// Reject Product Request
export interface RejectProductRequest {
  reason: string;
}

// Flag Product Request
export interface FlagProductRequest {
  reason: string;
  flagType: FlagType;
}

// Bulk Approve Request
export interface BulkApproveRequest {
  productIds: string[];
  remarks?: string;
}

// ============================================
// RESPONSE INTERFACES
// ============================================

// Products List Response Data
export interface AdminProductsListData {
  products: AdminProductSummary[];
  pagination: Pagination;
}

// Pending Products Response Data
export interface PendingProductsData {
  products: AdminProduct[];
  total: number;
}

// Single Product Response Data
export interface AdminProductData {
  product: AdminProduct;
}

// Price Anomalies Response Data
export interface PriceAnomaliesData {
  anomalies: PriceAnomaly[];
}

// Product Stats Response Data
export interface ProductStatsData extends ProductStats {}

// Bulk Approve Response Data
export interface BulkApproveData extends BulkOperationResult {}

// ============================================
// TYPE ALIASES FOR RESPONSES
// ============================================

export type AdminProductsListResponse = ApiResponse<AdminProductsListData>;
export type PendingProductsResponse = ApiResponse<PendingProductsData>;
export type AdminProductDetailResponse = ApiResponse<AdminProductData>;
export type ApproveProductResponse = ApiResponse<AdminProductData>;
export type RejectProductResponse = ApiResponse<AdminProductData>;
export type FlagProductResponse = ApiResponse<AdminProductData>;
export type BulkApproveResponse = ApiResponse<BulkApproveData>;
export type PriceAnomaliesResponse = ApiResponse<PriceAnomaliesData>;
export type ProductStatsResponse = ApiResponse<ProductStatsData>;
