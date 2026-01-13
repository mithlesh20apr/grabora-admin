// ============================================
// ADMIN PRODUCT STATE REDUCER
// Admin Product Moderation NgRx Reducer
// ============================================

import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import {
  AdminProduct,
  AdminProductSummary,
  AdminProductFilters,
  PriceAnomaly,
  ProductStats,
  BulkOperationResult,
  Pagination
} from '../../core/models/product-moderation.model';
import * as AdminProductActions from './admin-product.actions';

// ============================================
// STATE INTERFACE
// ============================================

export interface AdminProductState extends EntityState<AdminProductSummary> {
  selectedProductId: string | null;
  currentProduct: AdminProduct | null;
  pendingProducts: AdminProduct[];
  pendingTotal: number;
  priceAnomalies: PriceAnomaly[];
  stats: ProductStats | null;
  lastBulkResult: BulkOperationResult | null;
  pagination: Pagination | null;
  filters: AdminProductFilters;
  loading: boolean;
  success: boolean;
  error: string | null;
  actionLoading: boolean;
  actionSuccess: boolean;
  actionError: string | null;
}

// ============================================
// ENTITY ADAPTER
// ============================================

export const adminProductAdapter: EntityAdapter<AdminProductSummary> = createEntityAdapter<AdminProductSummary>({
  selectId: (product: AdminProductSummary) => product._id
});

// ============================================
// INITIAL STATE
// ============================================

export const initialState: AdminProductState = adminProductAdapter.getInitialState({
  selectedProductId: null,
  currentProduct: null,
  pendingProducts: [],
  pendingTotal: 0,
  priceAnomalies: [],
  stats: null,
  lastBulkResult: null,
  pagination: null,
  filters: {},
  loading: false,
  success: false,
  error: null,
  actionLoading: false,
  actionSuccess: false,
  actionError: null
});

// ============================================
// REDUCER
// ============================================

export const adminProductReducer = createReducer(
  initialState,

  // Load Products
  on(AdminProductActions.loadAdminProducts, (state, { filters }) => ({
    ...state,
    filters: filters || {},
    loading: true,
    error: null
  })),
  on(AdminProductActions.loadAdminProductsSuccess, (state, { products, pagination }) =>
    adminProductAdapter.setAll(products, {
      ...state,
      pagination,
      loading: false,
      success: true
    })
  ),
  on(AdminProductActions.loadAdminProductsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Pending Products
  on(AdminProductActions.loadPendingProducts, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AdminProductActions.loadPendingProductsSuccess, (state, { products, total }) => ({
    ...state,
    pendingProducts: products,
    pendingTotal: total,
    loading: false,
    success: true
  })),
  on(AdminProductActions.loadPendingProductsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Product By ID
  on(AdminProductActions.loadAdminProductById, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AdminProductActions.loadAdminProductByIdSuccess, (state, { product }) => ({
    ...state,
    currentProduct: product,
    selectedProductId: product._id,
    loading: false,
    success: true
  })),
  on(AdminProductActions.loadAdminProductByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Approve Product
  on(AdminProductActions.approveProduct, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(AdminProductActions.approveProductSuccess, (state, { product }) => {
    const updatedState = adminProductAdapter.updateOne(
      { id: product._id, changes: { status: product.status, moderationStatus: product.moderationStatus } },
      state
    );
    return {
      ...updatedState,
      currentProduct: state.currentProduct?._id === product._id ? product : state.currentProduct,
      pendingProducts: state.pendingProducts.filter(p => p._id !== product._id),
      pendingTotal: Math.max(0, state.pendingTotal - 1),
      actionLoading: false,
      actionSuccess: true
    };
  }),
  on(AdminProductActions.approveProductFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Reject Product
  on(AdminProductActions.rejectProduct, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(AdminProductActions.rejectProductSuccess, (state, { product }) => {
    const updatedState = adminProductAdapter.updateOne(
      { id: product._id, changes: { status: product.status, moderationStatus: product.moderationStatus } },
      state
    );
    return {
      ...updatedState,
      currentProduct: state.currentProduct?._id === product._id ? product : state.currentProduct,
      pendingProducts: state.pendingProducts.filter(p => p._id !== product._id),
      pendingTotal: Math.max(0, state.pendingTotal - 1),
      actionLoading: false,
      actionSuccess: true
    };
  }),
  on(AdminProductActions.rejectProductFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Flag Product
  on(AdminProductActions.flagProduct, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(AdminProductActions.flagProductSuccess, (state, { product }) => {
    const updatedState = adminProductAdapter.updateOne(
      { id: product._id, changes: { status: 'flagged' } },
      state
    );
    return {
      ...updatedState,
      currentProduct: state.currentProduct?._id === product._id ? product : state.currentProduct,
      actionLoading: false,
      actionSuccess: true
    };
  }),
  on(AdminProductActions.flagProductFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Bulk Approve Products
  on(AdminProductActions.bulkApproveProducts, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(AdminProductActions.bulkApproveProductsSuccess, (state, { result }) => ({
    ...state,
    lastBulkResult: result,
    pendingTotal: Math.max(0, state.pendingTotal - result.successCount),
    actionLoading: false,
    actionSuccess: true
  })),
  on(AdminProductActions.bulkApproveProductsFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Load Price Anomalies
  on(AdminProductActions.loadPriceAnomalies, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AdminProductActions.loadPriceAnomaliesSuccess, (state, { anomalies }) => ({
    ...state,
    priceAnomalies: anomalies,
    loading: false,
    success: true
  })),
  on(AdminProductActions.loadPriceAnomaliesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Product Stats
  on(AdminProductActions.loadProductStats, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AdminProductActions.loadProductStatsSuccess, (state, { stats }) => ({
    ...state,
    stats,
    loading: false,
    success: true
  })),
  on(AdminProductActions.loadProductStatsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Set Selected Product
  on(AdminProductActions.setSelectedProduct, (state, { productId }) => ({
    ...state,
    selectedProductId: productId
  })),

  // Clear State
  on(AdminProductActions.clearAdminProductState, () => initialState),

  on(AdminProductActions.clearAdminProductError, (state) => ({
    ...state,
    error: null,
    actionError: null
  })),

  // Set/Clear Filters
  on(AdminProductActions.setAdminProductFilters, (state, { filters }) => ({
    ...state,
    filters
  })),

  on(AdminProductActions.clearAdminProductFilters, (state) => ({
    ...state,
    filters: {}
  }))
);
