// ============================================
// SELLER STATE SELECTORS
// Admin Seller Module NgRx Selectors
// ============================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SellerState, sellerAdapter } from './seller.reducer';

// ============================================
// FEATURE SELECTOR
// ============================================

export const selectSellerState = createFeatureSelector<SellerState>('seller');

// ============================================
// ENTITY SELECTORS
// ============================================

const { selectIds, selectEntities, selectAll, selectTotal } = sellerAdapter.getSelectors();

export const selectSellerIds = createSelector(selectSellerState, selectIds);
export const selectSellerEntities = createSelector(selectSellerState, selectEntities);
export const selectAllSellers = createSelector(selectSellerState, selectAll);
export const selectSellerTotal = createSelector(selectSellerState, selectTotal);

// ============================================
// BASIC SELECTORS
// ============================================

export const selectSelectedSellerId = createSelector(
  selectSellerState,
  (state: SellerState) => state.selectedSellerId
);

export const selectCurrentSeller = createSelector(
  selectSellerState,
  (state: SellerState) => state.currentSeller
);

export const selectPendingApprovalSellers = createSelector(
  selectSellerState,
  (state: SellerState) => state.pendingApprovalSellers
);

export const selectSellerPagination = createSelector(
  selectSellerState,
  (state: SellerState) => state.pagination
);

export const selectSellerFilters = createSelector(
  selectSellerState,
  (state: SellerState) => state.filters
);

// ============================================
// LOADING & ERROR SELECTORS
// ============================================

export const selectSellerLoading = createSelector(
  selectSellerState,
  (state: SellerState) => state.loading
);

export const selectSellerSuccess = createSelector(
  selectSellerState,
  (state: SellerState) => state.success
);

export const selectSellerError = createSelector(
  selectSellerState,
  (state: SellerState) => state.error
);

export const selectSellerActionLoading = createSelector(
  selectSellerState,
  (state: SellerState) => state.actionLoading
);

export const selectSellerActionSuccess = createSelector(
  selectSellerState,
  (state: SellerState) => state.actionSuccess
);

export const selectSellerActionError = createSelector(
  selectSellerState,
  (state: SellerState) => state.actionError
);

// ============================================
// DERIVED SELECTORS
// ============================================

export const selectSelectedSeller = createSelector(
  selectSellerEntities,
  selectSelectedSellerId,
  (entities, selectedId) => selectedId ? entities[selectedId] : null
);

export const selectPendingApprovalCount = createSelector(
  selectPendingApprovalSellers,
  (sellers) => (sellers || []).length
);

export const selectActiveSellers = createSelector(
  selectAllSellers,
  (sellers) => (sellers || []).filter(s => s.status === 'active')
);

export const selectSuspendedSellers = createSelector(
  selectAllSellers,
  (sellers) => (sellers || []).filter(s => s.status === 'suspended')
);

export const selectBlockedSellers = createSelector(
  selectAllSellers,
  (sellers) => (sellers || []).filter(s => s.status === 'blocked')
);

export const selectApprovedSellers = createSelector(
  selectAllSellers,
  (sellers) => (sellers || []).filter(s => s.isApproved)
);

export const selectUnapprovedSellers = createSelector(
  selectAllSellers,
  (sellers) => (sellers || []).filter(s => !s.isApproved)
);

export const selectKycCompletedSellers = createSelector(
  selectAllSellers,
  (sellers) => (sellers || []).filter(s => s.isKycCompleted)
);

export const selectKycPendingSellers = createSelector(
  selectAllSellers,
  (sellers) => (sellers || []).filter(s => !s.isKycCompleted)
);

// ============================================
// STATS SELECTORS
// ============================================

export const selectSellerStats = createSelector(
  selectAllSellers,
  (sellers) => {
    const safeSellers = sellers || [];
    return {
      total: safeSellers.length,
      active: safeSellers.filter(s => s.status === 'active').length,
      suspended: safeSellers.filter(s => s.status === 'suspended').length,
      blocked: safeSellers.filter(s => s.status === 'blocked').length,
      approved: safeSellers.filter(s => s.isApproved).length,
      pending: safeSellers.filter(s => !s.isApproved).length,
      kycCompleted: safeSellers.filter(s => s.isKycCompleted).length
    };
  }
);

export const selectSellerById = (id: string) => createSelector(
  selectSellerEntities,
  (entities) => entities[id]
);

// ============================================
// PAGINATION HELPERS
// ============================================

export const selectCurrentPage = createSelector(
  selectSellerPagination,
  (pagination) => pagination?.page || 1
);

export const selectTotalPages = createSelector(
  selectSellerPagination,
  (pagination) => pagination?.pages || 0
);

export const selectTotalSellers = createSelector(
  selectSellerPagination,
  (pagination) => pagination?.total || 0
);

export const selectPageSize = createSelector(
  selectSellerPagination,
  (pagination) => pagination?.limit || 20
);

// ============================================
// CURRENT SELLER KYC SELECTORS
// ============================================

export const selectCurrentSellerKycDocuments = createSelector(
  selectCurrentSeller,
  (seller) => seller?.kycDocuments || []
);

export const selectCurrentSellerBankDetails = createSelector(
  selectCurrentSeller,
  (seller) => seller?.bankDetails
);

export const selectCurrentSellerMetrics = createSelector(
  selectCurrentSeller,
  (seller) => seller?.metrics
);

export const selectCurrentSellerAddress = createSelector(
  selectCurrentSeller,
  (seller) => seller?.address
);

// ============================================
// SEARCH/FILTER SELECTORS
// ============================================

export const selectFilteredSellers = createSelector(
  selectAllSellers,
  selectSellerFilters,
  (sellers, filters) => {
    let filtered = [...(sellers || [])];

    if (filters.status) {
      filtered = filtered.filter(s => s.status === filters.status);
    }

    if (filters.isApproved !== undefined) {
      filtered = filtered.filter(s => s.isApproved === filters.isApproved);
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(s =>
        s.storeName?.toLowerCase().includes(search) ||
        s.email?.toLowerCase().includes(search) ||
        s.name?.toLowerCase().includes(search)
      );
    }

    return filtered;
  }
);
