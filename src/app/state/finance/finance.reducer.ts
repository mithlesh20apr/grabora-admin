// ============================================
// FINANCE STATE REDUCER
// Admin Finance NgRx Reducer
// ============================================

import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import {
  SellerWallet,
  Settlement,
  WalletSummary,
  WalletTransaction,
  SettlementStats,
  WalletFilters,
  SettlementFilters,
  Pagination
} from '../../core/models/finance.model';
import * as FinanceActions from './finance.actions';

// ============================================
// WALLET STATE
// ============================================

export interface WalletState extends EntityState<SellerWallet> {
  summary: WalletSummary | null;
  selectedSellerId: string | null;
  selectedWalletDetail: {
    wallet: any;
    seller: any;
    transactions: WalletTransaction[];
  } | null;
  filters: WalletFilters;
  pagination: Pagination | null;
}

export const walletAdapter: EntityAdapter<SellerWallet> = createEntityAdapter<SellerWallet>({
  selectId: (wallet: SellerWallet) => wallet._id || wallet.sellerId?._id || wallet.sellerId?.sellerId || '',
  sortComparer: (a, b) => (b.availableBalance || 0) - (a.availableBalance || 0)
});

export const initialWalletState: WalletState = walletAdapter.getInitialState({
  summary: null,
  selectedSellerId: null,
  selectedWalletDetail: null,
  filters: {},
  pagination: null
});

// ============================================
// SETTLEMENT STATE
// ============================================

export interface SettlementState extends EntityState<Settlement> {
  stats: SettlementStats | null;
  pendingSettlements: Settlement[];
  totalPendingAmount: number;
  selectedSettlementId: string | null;
  filters: SettlementFilters;
  pagination: Pagination | null;
}

export const settlementAdapter: EntityAdapter<Settlement> = createEntityAdapter<Settlement>({
  selectId: (settlement: Settlement) => settlement._id || settlement.id || settlement.settlementId,
  sortComparer: (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
});

export const initialSettlementState: SettlementState = settlementAdapter.getInitialState({
  stats: null,
  pendingSettlements: [],
  totalPendingAmount: 0,
  selectedSettlementId: null,
  filters: {},
  pagination: null
});

// ============================================
// COMBINED FINANCE STATE
// ============================================

export interface FinanceState {
  wallets: WalletState;
  settlements: SettlementState;
  loading: boolean;
  error: string | null;
}

export const initialFinanceState: FinanceState = {
  wallets: initialWalletState,
  settlements: initialSettlementState,
  loading: false,
  error: null
};

// ============================================
// REDUCER
// ============================================

export const financeReducer = createReducer(
  initialFinanceState,

  // ----------------------------------------
  // LOAD WALLETS
  // ----------------------------------------
  on(FinanceActions.loadWallets, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.loadWalletsSuccess, (state, { wallets, summary, pagination }) => ({
    ...state,
    wallets: walletAdapter.setAll(wallets, {
      ...state.wallets,
      summary,
      pagination
    }),
    loading: false
  })),

  on(FinanceActions.loadWalletsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD WALLET BY SELLER ID
  // ----------------------------------------
  on(FinanceActions.loadWalletBySellerId, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.loadWalletBySellerIdSuccess, (state, { wallet, seller, transactions }) => ({
    ...state,
    wallets: {
      ...state.wallets,
      selectedWalletDetail: { wallet, seller, transactions }
    },
    loading: false
  })),

  on(FinanceActions.loadWalletBySellerIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // ADJUST WALLET
  // ----------------------------------------
  on(FinanceActions.adjustWallet, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.adjustWalletSuccess, (state, { sellerId, wallet }) => ({
    ...state,
    wallets: walletAdapter.updateOne(
      {
        id: sellerId,
        changes: { availableBalance: wallet.availableBalance }
      },
      state.wallets
    ),
    loading: false
  })),

  on(FinanceActions.adjustWalletFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // HOLD WALLET AMOUNT
  // ----------------------------------------
  on(FinanceActions.holdWalletAmount, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.holdWalletAmountSuccess, (state, { sellerId, wallet }) => ({
    ...state,
    wallets: walletAdapter.updateOne(
      {
        id: sellerId,
        changes: {
          availableBalance: wallet.availableBalance,
          onHoldBalance: wallet.onHoldBalance
        }
      },
      state.wallets
    ),
    loading: false
  })),

  on(FinanceActions.holdWalletAmountFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // RELEASE HOLD AMOUNT
  // ----------------------------------------
  on(FinanceActions.releaseHoldAmount, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.releaseHoldAmountSuccess, (state, { sellerId, wallet }) => ({
    ...state,
    wallets: walletAdapter.updateOne(
      {
        id: sellerId,
        changes: {
          availableBalance: wallet.availableBalance,
          onHoldBalance: wallet.onHoldBalance
        }
      },
      state.wallets
    ),
    loading: false
  })),

  on(FinanceActions.releaseHoldAmountFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD SETTLEMENTS
  // ----------------------------------------
  on(FinanceActions.loadSettlements, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.loadSettlementsSuccess, (state, { settlements, stats, pagination }) => ({
    ...state,
    settlements: settlementAdapter.setAll(settlements, {
      ...state.settlements,
      stats,
      pagination
    }),
    loading: false
  })),

  on(FinanceActions.loadSettlementsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD PENDING SETTLEMENTS
  // ----------------------------------------
  on(FinanceActions.loadPendingSettlements, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.loadPendingSettlementsSuccess, (state, { settlements, totalPendingAmount }) => ({
    ...state,
    settlements: {
      ...state.settlements,
      pendingSettlements: settlements,
      totalPendingAmount
    },
    loading: false
  })),

  on(FinanceActions.loadPendingSettlementsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // CREATE SETTLEMENT
  // ----------------------------------------
  on(FinanceActions.createSettlement, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.createSettlementSuccess, (state, { settlement }) => ({
    ...state,
    settlements: settlementAdapter.addOne(settlement, state.settlements),
    loading: false
  })),

  on(FinanceActions.createSettlementFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // PAY SETTLEMENT
  // ----------------------------------------
  on(FinanceActions.paySettlement, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.paySettlementSuccess, (state, { settlement }) => {
    const settlementId = settlement._id || settlement.id || settlement.settlementId;
    return {
      ...state,
      settlements: settlementAdapter.updateOne(
        {
          id: settlementId,
          changes: settlement
        },
        {
          ...state.settlements,
          pendingSettlements: state.settlements.pendingSettlements.filter(s => (s._id || s.id || s.settlementId) !== settlementId)
        }
      ),
      loading: false
    };
  }),

  on(FinanceActions.paySettlementFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // REJECT SETTLEMENT
  // ----------------------------------------
  on(FinanceActions.rejectSettlement, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.rejectSettlementSuccess, (state, { settlement }) => {
    const settlementId = settlement._id || settlement.id || settlement.settlementId;
    return {
      ...state,
      settlements: settlementAdapter.updateOne(
        {
          id: settlementId,
          changes: settlement
        },
        {
          ...state.settlements,
          pendingSettlements: state.settlements.pendingSettlements.filter(s => (s._id || s.id || s.settlementId) !== settlementId)
        }
      ),
      loading: false
    };
  }),

  on(FinanceActions.rejectSettlementFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // BULK PAY SETTLEMENTS
  // ----------------------------------------
  on(FinanceActions.bulkPaySettlements, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(FinanceActions.bulkPaySettlementsSuccess, (state, { result }) => ({
    ...state,
    settlements: settlementAdapter.updateMany(
      result.results.success.map((item: { settlementId: string }) => ({
        id: item.settlementId,
        changes: { status: 'completed' as const }
      })),
      {
        ...state.settlements,
        pendingSettlements: state.settlements.pendingSettlements.filter(
          s => !result.results.success.some((item: { settlementId: string }) => item.settlementId === (s._id || s.id))
        )
      }
    ),
    loading: false
  })),

  on(FinanceActions.bulkPaySettlementsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // SET SELECTED
  // ----------------------------------------
  on(FinanceActions.setSelectedWallet, (state, { sellerId }) => ({
    ...state,
    wallets: {
      ...state.wallets,
      selectedSellerId: sellerId
    }
  })),

  on(FinanceActions.setSelectedSettlement, (state, { settlementId }) => ({
    ...state,
    settlements: {
      ...state.settlements,
      selectedSettlementId: settlementId
    }
  })),

  // ----------------------------------------
  // SET FILTERS
  // ----------------------------------------
  on(FinanceActions.setWalletFilters, (state, { filters }) => ({
    ...state,
    wallets: {
      ...state.wallets,
      filters
    }
  })),

  on(FinanceActions.setSettlementFilters, (state, { filters }) => ({
    ...state,
    settlements: {
      ...state.settlements,
      filters
    }
  })),

  on(FinanceActions.clearFinanceFilters, (state) => ({
    ...state,
    wallets: {
      ...state.wallets,
      filters: {}
    },
    settlements: {
      ...state.settlements,
      filters: {}
    }
  })),

  // ----------------------------------------
  // CLEAR STATE
  // ----------------------------------------
  on(FinanceActions.clearFinanceState, () => initialFinanceState),

  on(FinanceActions.clearFinanceError, (state) => ({
    ...state,
    error: null
  }))
);

// ============================================
// ADAPTER SELECTORS
// ============================================

export const {
  selectIds: selectWalletIds,
  selectEntities: selectWalletEntities,
  selectAll: selectAllWallets,
  selectTotal: selectTotalWallets
} = walletAdapter.getSelectors();

export const {
  selectIds: selectSettlementIds,
  selectEntities: selectSettlementEntities,
  selectAll: selectAllSettlements,
  selectTotal: selectTotalSettlements
} = settlementAdapter.getSelectors();
