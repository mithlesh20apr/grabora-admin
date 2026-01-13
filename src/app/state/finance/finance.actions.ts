// ============================================
// FINANCE STATE ACTIONS
// Admin Finance NgRx Actions
// ============================================

import { createAction, props } from '@ngrx/store';
import {
  SellerWallet,
  WalletSummary,
  WalletTransaction,
  Settlement,
  SettlementStats,
  WalletFilters,
  WalletAdjustRequest,
  WalletHoldRequest,
  WalletReleaseHoldRequest,
  SettlementFilters,
  CreateSettlementRequest,
  PaySettlementRequest,
  RejectSettlementRequest,
  BulkPayRequest,
  BulkPayData,
  Pagination
} from '../../core/models/finance.model';

// ============================================
// LOAD WALLETS
// ============================================

export const loadWallets = createAction(
  '[Finance] Load Wallets',
  props<{ filters?: WalletFilters }>()
);

export const loadWalletsSuccess = createAction(
  '[Finance] Load Wallets Success',
  props<{ wallets: SellerWallet[]; summary: WalletSummary; pagination: Pagination }>()
);

export const loadWalletsFailure = createAction(
  '[Finance] Load Wallets Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD WALLET BY SELLER ID
// ============================================

export const loadWalletBySellerId = createAction(
  '[Finance] Load Wallet By Seller ID',
  props<{ sellerId: string }>()
);

export const loadWalletBySellerIdSuccess = createAction(
  '[Finance] Load Wallet By Seller ID Success',
  props<{ wallet: any; seller: any; transactions: WalletTransaction[] }>()
);

export const loadWalletBySellerIdFailure = createAction(
  '[Finance] Load Wallet By Seller ID Failure',
  props<{ error: string }>()
);

// ============================================
// ADJUST WALLET
// ============================================

export const adjustWallet = createAction(
  '[Finance] Adjust Wallet',
  props<{ sellerId: string; data: WalletAdjustRequest }>()
);

export const adjustWalletSuccess = createAction(
  '[Finance] Adjust Wallet Success',
  props<{ sellerId: string; wallet: { availableBalance: number }; transaction: WalletTransaction }>()
);

export const adjustWalletFailure = createAction(
  '[Finance] Adjust Wallet Failure',
  props<{ error: string }>()
);

// ============================================
// HOLD WALLET AMOUNT
// ============================================

export const holdWalletAmount = createAction(
  '[Finance] Hold Wallet Amount',
  props<{ sellerId: string; data: WalletHoldRequest }>()
);

export const holdWalletAmountSuccess = createAction(
  '[Finance] Hold Wallet Amount Success',
  props<{ sellerId: string; wallet: { availableBalance: number; onHoldBalance: number } }>()
);

export const holdWalletAmountFailure = createAction(
  '[Finance] Hold Wallet Amount Failure',
  props<{ error: string }>()
);

// ============================================
// RELEASE HOLD AMOUNT
// ============================================

export const releaseHoldAmount = createAction(
  '[Finance] Release Hold Amount',
  props<{ sellerId: string; data: WalletReleaseHoldRequest }>()
);

export const releaseHoldAmountSuccess = createAction(
  '[Finance] Release Hold Amount Success',
  props<{ sellerId: string; wallet: { availableBalance: number; onHoldBalance: number } }>()
);

export const releaseHoldAmountFailure = createAction(
  '[Finance] Release Hold Amount Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD SETTLEMENTS
// ============================================

export const loadSettlements = createAction(
  '[Finance] Load Settlements',
  props<{ filters?: SettlementFilters }>()
);

export const loadSettlementsSuccess = createAction(
  '[Finance] Load Settlements Success',
  props<{ settlements: Settlement[]; stats: SettlementStats; pagination: Pagination }>()
);

export const loadSettlementsFailure = createAction(
  '[Finance] Load Settlements Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD PENDING SETTLEMENTS
// ============================================

export const loadPendingSettlements = createAction(
  '[Finance] Load Pending Settlements'
);

export const loadPendingSettlementsSuccess = createAction(
  '[Finance] Load Pending Settlements Success',
  props<{ settlements: Settlement[]; totalPendingAmount: number; pagination: Pagination }>()
);

export const loadPendingSettlementsFailure = createAction(
  '[Finance] Load Pending Settlements Failure',
  props<{ error: string }>()
);

// ============================================
// CREATE SETTLEMENT
// ============================================

export const createSettlement = createAction(
  '[Finance] Create Settlement',
  props<{ data: CreateSettlementRequest }>()
);

export const createSettlementSuccess = createAction(
  '[Finance] Create Settlement Success',
  props<{ settlement: Settlement }>()
);

export const createSettlementFailure = createAction(
  '[Finance] Create Settlement Failure',
  props<{ error: string }>()
);

// ============================================
// PAY SETTLEMENT
// ============================================

export const paySettlement = createAction(
  '[Finance] Pay Settlement',
  props<{ id: string; data: PaySettlementRequest }>()
);

export const paySettlementSuccess = createAction(
  '[Finance] Pay Settlement Success',
  props<{ settlement: Settlement }>()
);

export const paySettlementFailure = createAction(
  '[Finance] Pay Settlement Failure',
  props<{ error: string }>()
);

// ============================================
// REJECT SETTLEMENT
// ============================================

export const rejectSettlement = createAction(
  '[Finance] Reject Settlement',
  props<{ id: string; data: RejectSettlementRequest }>()
);

export const rejectSettlementSuccess = createAction(
  '[Finance] Reject Settlement Success',
  props<{ settlement: Settlement }>()
);

export const rejectSettlementFailure = createAction(
  '[Finance] Reject Settlement Failure',
  props<{ error: string }>()
);

// ============================================
// BULK PAY SETTLEMENTS
// ============================================

export const bulkPaySettlements = createAction(
  '[Finance] Bulk Pay Settlements',
  props<{ data: BulkPayRequest }>()
);

export const bulkPaySettlementsSuccess = createAction(
  '[Finance] Bulk Pay Settlements Success',
  props<{ result: BulkPayData }>()
);

export const bulkPaySettlementsFailure = createAction(
  '[Finance] Bulk Pay Settlements Failure',
  props<{ error: string }>()
);

// ============================================
// SET SELECTED
// ============================================

export const setSelectedWallet = createAction(
  '[Finance] Set Selected Wallet',
  props<{ sellerId: string | null }>()
);

export const setSelectedSettlement = createAction(
  '[Finance] Set Selected Settlement',
  props<{ settlementId: string | null }>()
);

// ============================================
// CLEAR STATE
// ============================================

export const clearFinanceState = createAction(
  '[Finance] Clear State'
);

export const clearFinanceError = createAction(
  '[Finance] Clear Error'
);

// ============================================
// SET FILTERS
// ============================================

export const setWalletFilters = createAction(
  '[Finance] Set Wallet Filters',
  props<{ filters: WalletFilters }>()
);

export const setSettlementFilters = createAction(
  '[Finance] Set Settlement Filters',
  props<{ filters: SettlementFilters }>()
);

export const clearFinanceFilters = createAction(
  '[Finance] Clear Filters'
);
