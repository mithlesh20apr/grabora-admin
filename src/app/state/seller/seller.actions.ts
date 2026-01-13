// ============================================
// SELLER STATE ACTIONS
// Admin Seller Module NgRx Actions
// ============================================

import { createAction, props } from '@ngrx/store';
import {
  Seller,
  SellerSummary,
  SellerFilters,
  ApproveSellerRequest,
  RejectSellerRequest,
  VerifyKycDocumentRequest,
  UpdateSellerStatusRequest,
  UpdateSellerProfileRequest,
  UpdateCommissionRequest,
  KycDocumentType,
  Pagination
} from '../../core/models/seller.model';

// ============================================
// LOAD SELLERS
// ============================================

export const loadSellers = createAction(
  '[Admin Seller] Load Sellers',
  props<{ filters?: SellerFilters }>()
);

export const loadSellersSuccess = createAction(
  '[Admin Seller] Load Sellers Success',
  props<{ sellers: SellerSummary[]; pagination: Pagination }>()
);

export const loadSellersFailure = createAction(
  '[Admin Seller] Load Sellers Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD PENDING APPROVAL SELLERS
// ============================================

export const loadPendingApprovalSellers = createAction(
  '[Admin Seller] Load Pending Approval Sellers'
);

export const loadPendingApprovalSellersSuccess = createAction(
  '[Admin Seller] Load Pending Approval Sellers Success',
  props<{ sellers: Seller[]; pagination: Pagination }>()
);

export const loadPendingApprovalSellersFailure = createAction(
  '[Admin Seller] Load Pending Approval Sellers Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD SELLER BY ID
// ============================================

export const loadSellerById = createAction(
  '[Admin Seller] Load Seller By ID',
  props<{ id: string }>()
);

export const loadSellerByIdSuccess = createAction(
  '[Admin Seller] Load Seller By ID Success',
  props<{ seller: Seller }>()
);

export const loadSellerByIdFailure = createAction(
  '[Admin Seller] Load Seller By ID Failure',
  props<{ error: string }>()
);

// ============================================
// APPROVE SELLER
// ============================================

export const approveSeller = createAction(
  '[Admin Seller] Approve Seller',
  props<{ id: string; data: ApproveSellerRequest }>()
);

export const approveSellerSuccess = createAction(
  '[Admin Seller] Approve Seller Success',
  props<{ sellerId: string; isApproved: boolean }>()
);

export const approveSellerFailure = createAction(
  '[Admin Seller] Approve Seller Failure',
  props<{ error: string }>()
);

// ============================================
// REJECT SELLER
// ============================================

export const rejectSeller = createAction(
  '[Admin Seller] Reject Seller',
  props<{ id: string; data: RejectSellerRequest }>()
);

export const rejectSellerSuccess = createAction(
  '[Admin Seller] Reject Seller Success',
  props<{ sellerId: string; isApproved: boolean; rejectionReason: string }>()
);

export const rejectSellerFailure = createAction(
  '[Admin Seller] Reject Seller Failure',
  props<{ error: string }>()
);

// ============================================
// VERIFY KYC DOCUMENT
// ============================================

export const verifyKycDocument = createAction(
  '[Admin Seller] Verify KYC Document',
  props<{ sellerId: string; docType: KycDocumentType; data: VerifyKycDocumentRequest }>()
);

export const verifyKycDocumentSuccess = createAction(
  '[Admin Seller] Verify KYC Document Success',
  props<{ sellerId: string; docType: KycDocumentType; verificationStatus: string }>()
);

export const verifyKycDocumentFailure = createAction(
  '[Admin Seller] Verify KYC Document Failure',
  props<{ error: string }>()
);

// ============================================
// UPDATE SELLER STATUS
// ============================================

export const updateSellerStatus = createAction(
  '[Admin Seller] Update Seller Status',
  props<{ id: string; data: UpdateSellerStatusRequest }>()
);

export const updateSellerStatusSuccess = createAction(
  '[Admin Seller] Update Seller Status Success',
  props<{ sellerId: string; status: string }>()
);

export const updateSellerStatusFailure = createAction(
  '[Admin Seller] Update Seller Status Failure',
  props<{ error: string }>()
);

// ============================================
// UPDATE SELLER PROFILE
// ============================================

export const updateSellerProfile = createAction(
  '[Admin Seller] Update Seller Profile',
  props<{ id: string; data: UpdateSellerProfileRequest }>()
);

export const updateSellerProfileSuccess = createAction(
  '[Admin Seller] Update Seller Profile Success',
  props<{ seller: Seller }>()
);

export const updateSellerProfileFailure = createAction(
  '[Admin Seller] Update Seller Profile Failure',
  props<{ error: string }>()
);

// ============================================
// UPDATE COMMISSION RATE
// ============================================

export const updateCommissionRate = createAction(
  '[Admin Seller] Update Commission Rate',
  props<{ id: string; data: UpdateCommissionRequest }>()
);

export const updateCommissionRateSuccess = createAction(
  '[Admin Seller] Update Commission Rate Success',
  props<{ sellerId: string; commissionRate: number }>()
);

export const updateCommissionRateFailure = createAction(
  '[Admin Seller] Update Commission Rate Failure',
  props<{ error: string }>()
);

// ============================================
// SET SELECTED SELLER
// ============================================

export const setSelectedSeller = createAction(
  '[Admin Seller] Set Selected Seller',
  props<{ sellerId: string | null }>()
);

// ============================================
// CLEAR SELLER STATE
// ============================================

export const clearSellerState = createAction(
  '[Admin Seller] Clear Seller State'
);

export const clearSellerError = createAction(
  '[Admin Seller] Clear Seller Error'
);

// ============================================
// SET FILTERS
// ============================================

export const setSellerFilters = createAction(
  '[Admin Seller] Set Filters',
  props<{ filters: SellerFilters }>()
);

export const clearSellerFilters = createAction(
  '[Admin Seller] Clear Filters'
);
