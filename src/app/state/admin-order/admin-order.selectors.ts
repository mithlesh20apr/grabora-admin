// ============================================
// ADMIN ORDER STATE SELECTORS
// Admin Order Monitoring NgRx Selectors
// ============================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AdminOrderState, adminOrderAdapter } from './admin-order.reducer';

// ============================================
// FEATURE SELECTOR
// ============================================

export const selectAdminOrderState = createFeatureSelector<AdminOrderState>('adminOrder');

// ============================================
// ENTITY SELECTORS
// ============================================

const { selectIds, selectEntities, selectAll, selectTotal } = adminOrderAdapter.getSelectors();

export const selectAdminOrderIds = createSelector(selectAdminOrderState, selectIds);
export const selectAdminOrderEntities = createSelector(selectAdminOrderState, selectEntities);
export const selectAllAdminOrders = createSelector(selectAdminOrderState, selectAll);
export const selectAdminOrderTotal = createSelector(selectAdminOrderState, selectTotal);

// ============================================
// BASIC SELECTORS
// ============================================

export const selectSelectedOrderId = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.selectedOrderId
);

export const selectCurrentOrder = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.currentOrder
);

export const selectDelayedOrders = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.delayedOrders
);

export const selectSlaViolations = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.slaViolations
);

export const selectSlaViolationSummary = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.slaViolationSummary
);

export const selectSlaConfig = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.slaConfig
);

export const selectSellerStats = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.sellerStats
);

export const selectAdminOrderPagination = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.pagination
);

export const selectAdminOrderFilters = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.filters
);

// ============================================
// LOADING & ERROR SELECTORS
// ============================================

export const selectAdminOrderLoading = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.loading
);

export const selectAdminOrderSuccess = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.success
);

export const selectAdminOrderError = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.error
);

export const selectAdminOrderActionLoading = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.actionLoading
);

export const selectAdminOrderActionSuccess = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.actionSuccess
);

export const selectAdminOrderActionError = createSelector(
  selectAdminOrderState,
  (state: AdminOrderState) => state.actionError
);

// ============================================
// DERIVED SELECTORS
// ============================================

export const selectSelectedOrder = createSelector(
  selectAdminOrderEntities,
  selectSelectedOrderId,
  (entities, selectedId) => selectedId ? entities[selectedId] : null
);

export const selectDelayedOrdersCount = createSelector(
  selectDelayedOrders,
  (orders) => orders.length
);

export const selectSlaViolationsCount = createSelector(
  selectSlaViolationSummary,
  (summary) => summary?.total || 0
);

export const selectCriticalViolationsCount = createSelector(
  selectSlaViolationSummary,
  (summary) => summary?.bySeverity?.critical || 0
);

export const selectHighViolationsCount = createSelector(
  selectSlaViolationSummary,
  (summary) => summary?.bySeverity?.high || 0
);

// ============================================
// ORDER STATUS SELECTORS
// ============================================

export const selectPendingOrders = createSelector(
  selectAllAdminOrders,
  (orders) => orders.filter(o => o.orderStatus === 'pending')
);

export const selectConfirmedOrders = createSelector(
  selectAllAdminOrders,
  (orders) => orders.filter(o => o.orderStatus === 'confirmed')
);

export const selectShippedOrders = createSelector(
  selectAllAdminOrders,
  (orders) => orders.filter(o => o.orderStatus === 'shipped')
);

export const selectDeliveredOrders = createSelector(
  selectAllAdminOrders,
  (orders) => orders.filter(o => o.orderStatus === 'delivered')
);

export const selectCancelledOrders = createSelector(
  selectAllAdminOrders,
  (orders) => orders.filter(o => o.orderStatus === 'cancelled')
);

export const selectDelayedAdminOrders = createSelector(
  selectAllAdminOrders,
  (orders) => orders.filter(o => o.isDelayed)
);

// ============================================
// SELLER STATS SELECTORS
// ============================================

export const selectSellerStatsById = (sellerId: string) => createSelector(
  selectSellerStats,
  (stats) => stats[sellerId]
);

// ============================================
// SEVERITY SELECTORS
// ============================================

export const selectViolationsBySeverity = createSelector(
  selectSlaViolations,
  (violations) => ({
    critical: violations.filter(v => v.severity === 'critical'),
    high: violations.filter(v => v.severity === 'high'),
    medium: violations.filter(v => v.severity === 'medium'),
    low: violations.filter(v => v.severity === 'low')
  })
);

export const selectCriticalDelayedOrders = createSelector(
  selectDelayedOrders,
  (orders) => orders.filter(o => o.severity === 'critical')
);

export const selectHighPriorityDelayedOrders = createSelector(
  selectDelayedOrders,
  (orders) => orders.filter(o => o.severity === 'critical' || o.severity === 'high')
);

// ============================================
// PAGINATION HELPERS
// ============================================

export const selectAdminOrderCurrentPage = createSelector(
  selectAdminOrderPagination,
  (pagination) => pagination?.page || 1
);

export const selectAdminOrderTotalPages = createSelector(
  selectAdminOrderPagination,
  (pagination) => pagination?.pages || 0
);

export const selectAdminOrderPageSize = createSelector(
  selectAdminOrderPagination,
  (pagination) => pagination?.limit || 20
);

// ============================================
// FILTER SELECTORS
// ============================================

export const selectFilteredOrders = createSelector(
  selectAllAdminOrders,
  selectAdminOrderFilters,
  (orders, filters) => {
    let filtered = [...orders];

    if (filters.status) {
      filtered = filtered.filter(o => o.orderStatus === filters.status);
    }

    if (filters.sellerId) {
      filtered = filtered.filter(o => o.sellerId?.sellerId === filters.sellerId);
    }

    if (filters.delayed !== undefined) {
      filtered = filtered.filter(o => o.isDelayed === filters.delayed);
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(o =>
        o.orderNumber?.toLowerCase().includes(search)
      );
    }

    return filtered;
  }
);

export const selectOrderById = (id: string) => createSelector(
  selectAdminOrderEntities,
  (entities) => entities[id]
);
