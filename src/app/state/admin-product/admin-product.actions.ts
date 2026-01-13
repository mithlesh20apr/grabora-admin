// ============================================
// ADMIN PRODUCT STATE ACTIONS
// Admin Product Moderation NgRx Actions
// ============================================

import { createAction, props } from '@ngrx/store';
import {
  AdminProduct,
  AdminProductSummary,
  AdminProductFilters,
  ApproveProductRequest,
  RejectProductRequest,
  FlagProductRequest,
  BulkApproveRequest,
  PriceAnomaly,
  ProductStats,
  BulkOperationResult,
  Pagination
} from '../../core/models/product-moderation.model';

// ============================================
// LOAD PRODUCTS
// ============================================

export const loadAdminProducts = createAction(
  '[Admin Product] Load Products',
  props<{ filters?: AdminProductFilters }>()
);

export const loadAdminProductsSuccess = createAction(
  '[Admin Product] Load Products Success',
  props<{ products: AdminProductSummary[]; pagination: Pagination }>()
);

export const loadAdminProductsFailure = createAction(
  '[Admin Product] Load Products Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD PENDING PRODUCTS
// ============================================

export const loadPendingProducts = createAction(
  '[Admin Product] Load Pending Products'
);

export const loadPendingProductsSuccess = createAction(
  '[Admin Product] Load Pending Products Success',
  props<{ products: AdminProduct[]; total: number }>()
);

export const loadPendingProductsFailure = createAction(
  '[Admin Product] Load Pending Products Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD PRODUCT BY ID
// ============================================

export const loadAdminProductById = createAction(
  '[Admin Product] Load Product By ID',
  props<{ id: string }>()
);

export const loadAdminProductByIdSuccess = createAction(
  '[Admin Product] Load Product By ID Success',
  props<{ product: AdminProduct }>()
);

export const loadAdminProductByIdFailure = createAction(
  '[Admin Product] Load Product By ID Failure',
  props<{ error: string }>()
);

// ============================================
// APPROVE PRODUCT
// ============================================

export const approveProduct = createAction(
  '[Admin Product] Approve Product',
  props<{ id: string; data: ApproveProductRequest }>()
);

export const approveProductSuccess = createAction(
  '[Admin Product] Approve Product Success',
  props<{ product: AdminProduct }>()
);

export const approveProductFailure = createAction(
  '[Admin Product] Approve Product Failure',
  props<{ error: string }>()
);

// ============================================
// REJECT PRODUCT
// ============================================

export const rejectProduct = createAction(
  '[Admin Product] Reject Product',
  props<{ id: string; data: RejectProductRequest }>()
);

export const rejectProductSuccess = createAction(
  '[Admin Product] Reject Product Success',
  props<{ product: AdminProduct }>()
);

export const rejectProductFailure = createAction(
  '[Admin Product] Reject Product Failure',
  props<{ error: string }>()
);

// ============================================
// FLAG PRODUCT
// ============================================

export const flagProduct = createAction(
  '[Admin Product] Flag Product',
  props<{ id: string; data: FlagProductRequest }>()
);

export const flagProductSuccess = createAction(
  '[Admin Product] Flag Product Success',
  props<{ product: AdminProduct }>()
);

export const flagProductFailure = createAction(
  '[Admin Product] Flag Product Failure',
  props<{ error: string }>()
);

// ============================================
// BULK APPROVE PRODUCTS
// ============================================

export const bulkApproveProducts = createAction(
  '[Admin Product] Bulk Approve Products',
  props<{ data: BulkApproveRequest }>()
);

export const bulkApproveProductsSuccess = createAction(
  '[Admin Product] Bulk Approve Products Success',
  props<{ result: BulkOperationResult }>()
);

export const bulkApproveProductsFailure = createAction(
  '[Admin Product] Bulk Approve Products Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD PRICE ANOMALIES
// ============================================

export const loadPriceAnomalies = createAction(
  '[Admin Product] Load Price Anomalies'
);

export const loadPriceAnomaliesSuccess = createAction(
  '[Admin Product] Load Price Anomalies Success',
  props<{ anomalies: PriceAnomaly[] }>()
);

export const loadPriceAnomaliesFailure = createAction(
  '[Admin Product] Load Price Anomalies Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD PRODUCT STATS
// ============================================

export const loadProductStats = createAction(
  '[Admin Product] Load Product Stats'
);

export const loadProductStatsSuccess = createAction(
  '[Admin Product] Load Product Stats Success',
  props<{ stats: ProductStats }>()
);

export const loadProductStatsFailure = createAction(
  '[Admin Product] Load Product Stats Failure',
  props<{ error: string }>()
);

// ============================================
// SET SELECTED PRODUCT
// ============================================

export const setSelectedProduct = createAction(
  '[Admin Product] Set Selected Product',
  props<{ productId: string | null }>()
);

// ============================================
// CLEAR STATE
// ============================================

export const clearAdminProductState = createAction(
  '[Admin Product] Clear State'
);

export const clearAdminProductError = createAction(
  '[Admin Product] Clear Error'
);

// ============================================
// SET FILTERS
// ============================================

export const setAdminProductFilters = createAction(
  '[Admin Product] Set Filters',
  props<{ filters: AdminProductFilters }>()
);

export const clearAdminProductFilters = createAction(
  '[Admin Product] Clear Filters'
);
