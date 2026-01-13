// ============================================
// ADMIN PRODUCT STATE SELECTORS
// Admin Product Moderation NgRx Selectors
// ============================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AdminProductState, adminProductAdapter } from './admin-product.reducer';

// ============================================
// FEATURE SELECTOR
// ============================================

export const selectAdminProductState = createFeatureSelector<AdminProductState>('adminProduct');

// ============================================
// ENTITY SELECTORS
// ============================================

const { selectIds, selectEntities, selectAll, selectTotal } = adminProductAdapter.getSelectors();

export const selectAdminProductIds = createSelector(selectAdminProductState, selectIds);
export const selectAdminProductEntities = createSelector(selectAdminProductState, selectEntities);
export const selectAllAdminProducts = createSelector(selectAdminProductState, selectAll);
export const selectAdminProductTotal = createSelector(selectAdminProductState, selectTotal);

// ============================================
// BASIC SELECTORS
// ============================================

export const selectSelectedProductId = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.selectedProductId
);

export const selectCurrentProduct = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.currentProduct
);

export const selectPendingProducts = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.pendingProducts
);

export const selectPendingTotal = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.pendingTotal
);

export const selectPriceAnomalies = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.priceAnomalies
);

export const selectProductStats = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.stats
);

export const selectLastBulkResult = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.lastBulkResult
);

export const selectAdminProductPagination = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.pagination
);

export const selectAdminProductFilters = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.filters
);

// ============================================
// LOADING & ERROR SELECTORS
// ============================================

export const selectAdminProductLoading = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.loading
);

export const selectAdminProductSuccess = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.success
);

export const selectAdminProductError = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.error
);

export const selectAdminProductActionLoading = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.actionLoading
);

export const selectAdminProductActionSuccess = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.actionSuccess
);

export const selectAdminProductActionError = createSelector(
  selectAdminProductState,
  (state: AdminProductState) => state.actionError
);

// ============================================
// DERIVED SELECTORS
// ============================================

export const selectSelectedProduct = createSelector(
  selectAdminProductEntities,
  selectSelectedProductId,
  (entities, selectedId) => selectedId ? entities[selectedId] : null
);

export const selectActiveProducts = createSelector(
  selectAllAdminProducts,
  (products) => products.filter(p => p.status === 'active')
);

export const selectRejectedProducts = createSelector(
  selectAllAdminProducts,
  (products) => products.filter(p => p.status === 'rejected')
);

export const selectFlaggedProducts = createSelector(
  selectAllAdminProducts,
  (products) => products.filter(p => p.status === 'flagged')
);

export const selectPendingModerationProducts = createSelector(
  selectAllAdminProducts,
  (products) => products.filter(p => p.moderationStatus === 'pending')
);

// ============================================
// STATS SELECTORS
// ============================================

export const selectProductStatsByStatus = createSelector(
  selectProductStats,
  (stats) => stats?.byStatus || { active: 0, pending: 0, rejected: 0, flagged: 0 }
);

export const selectProductStatsByCategory = createSelector(
  selectProductStats,
  (stats) => stats?.byCategory || []
);

export const selectTotalProductCount = createSelector(
  selectProductStats,
  (stats) => stats?.total || 0
);

export const selectFlaggedProductCount = createSelector(
  selectProductStats,
  (stats) => stats?.flagged || 0
);

export const selectPendingModerationCount = createSelector(
  selectProductStats,
  (stats) => stats?.pendingModeration || 0
);

// ============================================
// PRICE ANOMALIES SELECTORS
// ============================================

export const selectPriceAnomaliesCount = createSelector(
  selectPriceAnomalies,
  (anomalies) => anomalies.length
);

export const selectCriticalPriceAnomalies = createSelector(
  selectPriceAnomalies,
  (anomalies) => anomalies.filter(a => Math.abs(a.deviation) > 50)
);

// ============================================
// PAGINATION HELPERS
// ============================================

export const selectAdminProductCurrentPage = createSelector(
  selectAdminProductPagination,
  (pagination) => pagination?.page || 1
);

export const selectAdminProductTotalPages = createSelector(
  selectAdminProductPagination,
  (pagination) => pagination?.pages || 0
);

export const selectAdminProductPageSize = createSelector(
  selectAdminProductPagination,
  (pagination) => pagination?.limit || 20
);

// ============================================
// FILTER SELECTORS
// ============================================

export const selectFilteredProducts = createSelector(
  selectAllAdminProducts,
  selectAdminProductFilters,
  (products, filters) => {
    let filtered = [...products];

    if (filters.status) {
      filtered = filtered.filter(p => p.status === filters.status);
    }

    if (filters.moderationStatus) {
      filtered = filtered.filter(p => p.moderationStatus === filters.moderationStatus);
    }

    if (filters.sellerId) {
      filtered = filtered.filter(p => p.sellerId?.sellerId === filters.sellerId);
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(search) ||
        p.sku?.toLowerCase().includes(search)
      );
    }

    return filtered;
  }
);

export const selectProductById = (id: string) => createSelector(
  selectAdminProductEntities,
  (entities) => entities[id]
);
