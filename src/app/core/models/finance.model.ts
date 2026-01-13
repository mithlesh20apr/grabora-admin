// ============================================
// FINANCE & SETTLEMENTS MODELS
// Admin Finance Module - Part 5
// ============================================

import { Pagination, ApiResponse, SellerReference, BankDetails } from './seller.model';
export type { Pagination };

// Settlement Status Types
export type SettlementStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type WalletTransactionType = 'credit' | 'debit' | 'admin_credit' | 'admin_debit' | 'settlement' | 'refund' | 'commission' | 'penalty';
export type PaymentMode = 'neft' | 'imps' | 'rtgs' | 'upi';

// Seller Wallet Interface
export interface SellerWallet {
  _id: string;
  sellerId: SellerReference;
  availableBalance: number;
  onHoldBalance: number;
  totalEarnings: number;
  totalWithdrawn: number;
  lastUpdated?: string;
}

// Wallet Summary Interface
export interface WalletSummary {
  totalAvailable: number;
  totalOnHold: number;
  totalEarnings: number;
  totalWithdrawn: number;
}

// Wallet Transaction Interface
export interface WalletTransaction {
  _id: string;
  type: WalletTransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  reference?: string;
  reason?: string;
  orderId?: string;
  settlementId?: string;
  createdAt: string;
  createdBy?: string;
}

// Settlement Order Item
export interface SettlementOrderItem {
  orderId: string;
  orderNumber?: string;
  amount: number;
  commission?: number;
}

// Payment Details Interface
export interface PaymentDetails {
  utrNumber: string;
  bankReference: string;
  paymentMode: PaymentMode;
  paidAt?: string;
  processedBy?: string;
}

// Settlement Interface
export interface Settlement {
  _id: string;
  id?: string; // Alias for _id
  settlementId: string;
  sellerId: SellerReference & { bankDetails?: BankDetails };
  grossAmount: number;
  totalCommission: number;
  tdsAmount: number;
  netAmount: number;
  status: SettlementStatus;
  orders?: SettlementOrderItem[];
  paymentDetails?: PaymentDetails;
  failureReason?: string;
  remarks?: string;
  createdAt: string;
  processedAt?: string;
  paidAt?: string;
}

// Settlement Stats Interface
export interface SettlementStats {
  pending: {
    count: number;
    totalAmount: number;
  };
  processing?: {
    count: number;
    totalAmount: number;
  };
  completed: {
    count: number;
    totalAmount: number;
  };
  failed?: {
    count: number;
    totalAmount: number;
  };
}

// ============================================
// REQUEST DTOs
// ============================================

// Wallet List Filters
export interface WalletFilters {
  page?: number;
  limit?: number;
  sellerId?: string;
  minBalance?: number;
  maxBalance?: number;
  sortBy?: string;
  sortOrder?: number;
}

// Wallet Adjustment Request
export interface WalletAdjustRequest {
  type: 'credit' | 'debit';
  amount: number;
  reason: string;
  reference?: string;
}

// Wallet Hold Request
export interface WalletHoldRequest {
  amount: number;
  reason: string;
}

// Wallet Release Hold Request
export interface WalletReleaseHoldRequest {
  amount: number;
  reason: string;
}

// Settlement List Filters
export interface SettlementFilters {
  page?: number;
  limit?: number;
  status?: SettlementStatus;
  sellerId?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: number;
}

// Create Settlement Request
export interface CreateSettlementRequest {
  sellerId: string;
  amount: number;
  orders?: SettlementOrderItem[];
  remarks?: string;
}

// Pay Settlement Request
export interface PaySettlementRequest {
  utrNumber: string;
  bankReference: string;
  paymentMode: PaymentMode;
  remarks?: string;
}

// Reject Settlement Request
export interface RejectSettlementRequest {
  reason: string;
}

// Bulk Pay Request
export interface BulkPayRequest {
  settlementIds: string[];
  paymentMode: PaymentMode;
  remarks?: string;
}

// ============================================
// RESPONSE INTERFACES
// ============================================

// Wallets List Response Data
export interface WalletsListData {
  wallets: SellerWallet[];
  summary: WalletSummary;
  pagination: Pagination;
}

// Single Wallet Response Data
export interface WalletDetailData {
  wallet: {
    availableBalance: number;
    onHoldBalance: number;
    totalEarnings: number;
  };
  seller: SellerReference & { bankDetails?: BankDetails };
  recentTransactions: WalletTransaction[];
}

// Wallet Adjustment Response Data
export interface WalletAdjustData {
  wallet: {
    availableBalance: number;
  };
  transaction: WalletTransaction;
}

// Wallet Hold Response Data
export interface WalletHoldData {
  wallet: {
    availableBalance: number;
    onHoldBalance: number;
  };
}

// Settlements List Response Data
export interface SettlementsListData {
  settlements: Settlement[];
  stats: SettlementStats;
  pagination: Pagination;
}

// Pending Settlements Response Data
export interface PendingSettlementsData {
  settlements: Settlement[];
  totalPendingAmount: number;
  pagination: Pagination;
}

// Single Settlement Response Data
export interface SettlementData {
  settlement: Settlement;
}

// Bulk Pay Response Data
export interface BulkPayData {
  totalProcessed: number;
  successCount: number;
  failedCount: number;
  results: {
    success: Array<{ settlementId: string; sellerId: string }>;
    failed: Array<{ settlementId: string; reason: string }>;
  };
}

// ============================================
// TYPE ALIASES FOR RESPONSES
// ============================================

export type WalletsListResponse = ApiResponse<WalletsListData>;
export type WalletDetailResponse = ApiResponse<WalletDetailData>;
export type WalletAdjustResponse = ApiResponse<WalletAdjustData>;
export type WalletHoldResponse = ApiResponse<WalletHoldData>;
export type WalletReleaseResponse = ApiResponse<WalletHoldData>;
export type SettlementsListResponse = ApiResponse<SettlementsListData>;
export type PendingSettlementsResponse = ApiResponse<PendingSettlementsData>;
export type SettlementDetailResponse = ApiResponse<SettlementData>;
export type CreateSettlementResponse = ApiResponse<SettlementData>;
export type PaySettlementResponse = ApiResponse<SettlementData>;
export type RejectSettlementResponse = ApiResponse<SettlementData>;
export type BulkPayResponse = ApiResponse<BulkPayData>;
