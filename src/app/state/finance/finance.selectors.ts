// ============================================
// FINANCE STATE SELECTORS
// Admin Finance NgRx Selectors
// ============================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  FinanceState,
  selectAllWallets,
  selectWalletEntities,
  selectAllSettlements,
  selectSettlementEntities
} from './finance.reducer';

// ============================================
// FEATURE SELECTOR
// ============================================

export const selectFinanceState = createFeatureSelector<FinanceState>('finance');

// ============================================
// WALLET STATE SELECTORS
// ============================================

export const selectWalletsState = createSelector(
  selectFinanceState,
  (state) => state.wallets
);

export const selectSettlementsState = createSelector(
  selectFinanceState,
  (state) => state.settlements
);

// ============================================
// WALLET SELECTORS
// ============================================

export const selectWallets = createSelector(
  selectWalletsState,
  selectAllWallets
);

export const selectWalletEntitiesMap = createSelector(
  selectWalletsState,
  selectWalletEntities
);

export const selectWalletSummary = createSelector(
  selectWalletsState,
  (state) => state.summary
);

export const selectWalletPagination = createSelector(
  selectWalletsState,
  (state) => state.pagination
);

export const selectSelectedSellerId = createSelector(
  selectWalletsState,
  (state) => state.selectedSellerId
);

export const selectSelectedWalletDetail = createSelector(
  selectWalletsState,
  (state) => state.selectedWalletDetail
);

export const selectWalletFilters = createSelector(
  selectWalletsState,
  (state) => state.filters
);

export const selectWalletById = (sellerId: string) =>
  createSelector(selectWalletEntitiesMap, (entities) => entities[sellerId]);

export const selectSelectedWallet = createSelector(
  selectWalletEntitiesMap,
  selectSelectedSellerId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

// ============================================
// WALLET COMPUTED SELECTORS
// ============================================

export const selectWalletsWithLowBalance = createSelector(
  selectWallets,
  (wallets) => wallets.filter((w) => (w.availableBalance || 0) < 1000)
);

export const selectWalletsWithHoldAmount = createSelector(
  selectWallets,
  (wallets) => wallets.filter((w) => (w.onHoldBalance || 0) > 0)
);

export const selectTotalAvailableBalance = createSelector(
  selectWalletSummary,
  (summary) => summary?.totalAvailable || 0
);

export const selectTotalOnHoldBalance = createSelector(
  selectWalletSummary,
  (summary) => summary?.totalOnHold || 0
);

export const selectTotalPendingPayout = createSelector(
  selectWalletSummary,
  (summary) => summary?.totalWithdrawn || 0
);

// ============================================
// SETTLEMENT SELECTORS
// ============================================

export const selectSettlements = createSelector(
  selectSettlementsState,
  selectAllSettlements
);

export const selectSettlementEntitiesMap = createSelector(
  selectSettlementsState,
  selectSettlementEntities
);

export const selectSettlementStats = createSelector(
  selectSettlementsState,
  (state) => state.stats
);

export const selectSettlementPagination = createSelector(
  selectSettlementsState,
  (state) => state.pagination
);

export const selectPendingSettlements = createSelector(
  selectSettlementsState,
  (state) => state.pendingSettlements
);

export const selectTotalPendingAmount = createSelector(
  selectSettlementsState,
  (state) => state.totalPendingAmount
);

export const selectSelectedSettlementId = createSelector(
  selectSettlementsState,
  (state) => state.selectedSettlementId
);

export const selectSettlementFilters = createSelector(
  selectSettlementsState,
  (state) => state.filters
);

export const selectSettlementById = (id: string) =>
  createSelector(selectSettlementEntitiesMap, (entities) => entities[id]);

export const selectSelectedSettlement = createSelector(
  selectSettlementEntitiesMap,
  selectSelectedSettlementId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

// ============================================
// SETTLEMENT COMPUTED SELECTORS
// ============================================

export const selectSettlementsByStatus = (status: string) =>
  createSelector(selectSettlements, (settlements) =>
    settlements.filter((s) => s.status === status)
  );

export const selectPaidSettlements = createSelector(
  selectSettlements,
  (settlements) => settlements.filter((s) => s.status === 'completed')
);

export const selectRejectedSettlements = createSelector(
  selectSettlements,
  (settlements) => settlements.filter((s) => s.status === 'failed')
);

export const selectSettlementsBySeller = (sellerId: string) =>
  createSelector(selectSettlements, (settlements) =>
    settlements.filter((s) => s.sellerId?._id === sellerId || s.sellerId?.sellerId === sellerId)
  );

export const selectSettlementAmountByStatus = createSelector(
  selectSettlementStats,
  (stats) => ({
    pending: stats?.pending?.totalAmount || 0,
    paid: stats?.completed?.totalAmount || 0,
    processing: stats?.processing?.totalAmount || 0
  })
);

export const selectSettlementCounts = createSelector(
  selectSettlementStats,
  (stats) => ({
    pending: stats?.pending?.count || 0,
    paid: stats?.completed?.count || 0,
    processing: stats?.processing?.count || 0,
    rejected: stats?.failed?.count || 0
  })
);

// ============================================
// LOADING AND ERROR SELECTORS
// ============================================

export const selectFinanceLoading = createSelector(
  selectFinanceState,
  (state) => state.loading
);

export const selectFinanceError = createSelector(
  selectFinanceState,
  (state) => state.error
);

export const selectFinanceHasError = createSelector(
  selectFinanceState,
  (state) => !!state.error
);

// ============================================
// COMBINED SELECTORS
// ============================================

export const selectFinanceOverview = createSelector(
  selectWalletSummary,
  selectSettlementStats,
  selectPendingSettlements,
  (walletSummary, settlementStats, pendingSettlements) => ({
    walletSummary,
    settlementStats,
    pendingSettlements,
    pendingCount: pendingSettlements.length
  })
);

export const selectSellerFinanceDetails = (sellerId: string) =>
  createSelector(
    selectWalletById(sellerId),
    selectSettlementsBySeller(sellerId),
    (wallet, settlements) => ({
      wallet,
      settlements,
      pendingSettlements: settlements.filter((s) => s.status === 'pending'),
      paidSettlements: settlements.filter((s) => s.status === 'completed'),
      totalPaid: settlements
        .filter((s) => s.status === 'completed')
        .reduce((sum, s) => sum + s.netAmount, 0)
    })
  );

// ============================================
// FILTER STATE SELECTORS
// ============================================

export const selectHasActiveWalletFilters = createSelector(
  selectWalletFilters,
  (filters) => Object.keys(filters).some((key) => (filters as any)[key] !== undefined)
);

export const selectHasActiveSettlementFilters = createSelector(
  selectSettlementFilters,
  (filters) => Object.keys(filters).some((key) => (filters as any)[key] !== undefined)
);

// ============================================
// EXPORT INDEX
// ============================================

export * from './finance.actions';
