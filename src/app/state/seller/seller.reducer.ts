// ============================================
// SELLER STATE REDUCER
// Admin Seller Module NgRx Reducer
// ============================================

import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Seller, SellerSummary, SellerFilters, Pagination } from '../../core/models/seller.model';
import * as SellerActions from './seller.actions';

// ============================================
// STATE INTERFACE
// ============================================

export interface SellerState extends EntityState<SellerSummary> {
  selectedSellerId: string | null;
  currentSeller: Seller | null;
  pendingApprovalSellers: Seller[];
  pagination: Pagination | null;
  filters: SellerFilters;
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

export const sellerAdapter: EntityAdapter<SellerSummary> = createEntityAdapter<SellerSummary>({
  selectId: (seller: SellerSummary) => seller._id || seller.sellerId
});

// ============================================
// INITIAL STATE
// ============================================

export const initialState: SellerState = sellerAdapter.getInitialState({
  selectedSellerId: null,
  currentSeller: null,
  pendingApprovalSellers: [],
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

export const sellerReducer = createReducer(
  initialState,

  // Load Sellers
  on(SellerActions.loadSellers, (state, { filters }) => ({
    ...state,
    filters: filters || {},
    loading: true,
    error: null
  })),
  on(SellerActions.loadSellersSuccess, (state, { sellers, pagination }) =>
    sellerAdapter.setAll(sellers, {
      ...state,
      pagination,
      loading: false,
      success: true
    })
  ),
  on(SellerActions.loadSellersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Pending Approval Sellers
  on(SellerActions.loadPendingApprovalSellers, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(SellerActions.loadPendingApprovalSellersSuccess, (state, { sellers, pagination }) => ({
    ...state,
    pendingApprovalSellers: sellers,
    pagination,
    loading: false,
    success: true
  })),
  on(SellerActions.loadPendingApprovalSellersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Seller By ID
  on(SellerActions.loadSellerById, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(SellerActions.loadSellerByIdSuccess, (state, { seller }) => ({
    ...state,
    currentSeller: seller,
    selectedSellerId: seller._id || seller.sellerId,
    loading: false,
    success: true
  })),
  on(SellerActions.loadSellerByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Approve Seller
  on(SellerActions.approveSeller, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(SellerActions.approveSellerSuccess, (state, { sellerId, isApproved }) => {
    const updatedState = sellerAdapter.updateOne(
      { id: sellerId, changes: { isApproved } as Partial<SellerSummary> },
      state
    );
    return {
      ...updatedState,
      currentSeller: state.currentSeller?._id === sellerId || state.currentSeller?.sellerId === sellerId
        ? { ...state.currentSeller, isApproved }
        : state.currentSeller,
      pendingApprovalSellers: state.pendingApprovalSellers.filter(
        s => s._id !== sellerId && s.sellerId !== sellerId
      ),
      actionLoading: false,
      actionSuccess: true
    };
  }),
  on(SellerActions.approveSellerFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Reject Seller
  on(SellerActions.rejectSeller, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(SellerActions.rejectSellerSuccess, (state, { sellerId, isApproved, rejectionReason }) => {
    const updatedState = sellerAdapter.updateOne(
      { id: sellerId, changes: { isApproved } as Partial<SellerSummary> },
      state
    );
    return {
      ...updatedState,
      currentSeller: state.currentSeller?._id === sellerId || state.currentSeller?.sellerId === sellerId
        ? { ...state.currentSeller, isApproved, rejectionReason }
        : state.currentSeller,
      pendingApprovalSellers: state.pendingApprovalSellers.filter(
        s => s._id !== sellerId && s.sellerId !== sellerId
      ),
      actionLoading: false,
      actionSuccess: true
    };
  }),
  on(SellerActions.rejectSellerFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Verify KYC Document
  on(SellerActions.verifyKycDocument, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(SellerActions.verifyKycDocumentSuccess, (state, { sellerId, docType, verificationStatus }) => {
    if (state.currentSeller && (state.currentSeller._id === sellerId || state.currentSeller.sellerId === sellerId)) {
      const updatedKycDocuments = state.currentSeller.kycDocuments?.map(doc =>
        doc.type === docType ? { ...doc, verificationStatus: verificationStatus as any } : doc
      );
      return {
        ...state,
        currentSeller: { ...state.currentSeller, kycDocuments: updatedKycDocuments },
        actionLoading: false,
        actionSuccess: true
      };
    }
    return {
      ...state,
      actionLoading: false,
      actionSuccess: true
    };
  }),
  on(SellerActions.verifyKycDocumentFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Update Seller Status
  on(SellerActions.updateSellerStatus, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(SellerActions.updateSellerStatusSuccess, (state, { sellerId, status }) => {
    const updatedState = sellerAdapter.updateOne(
      { id: sellerId, changes: { status } as Partial<SellerSummary> },
      state
    );
    return {
      ...updatedState,
      currentSeller: state.currentSeller?._id === sellerId || state.currentSeller?.sellerId === sellerId
        ? { ...state.currentSeller, status: status as any }
        : state.currentSeller,
      actionLoading: false,
      actionSuccess: true
    };
  }),
  on(SellerActions.updateSellerStatusFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Update Seller Profile
  on(SellerActions.updateSellerProfile, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(SellerActions.updateSellerProfileSuccess, (state, { seller }) => {
    const updatedState = sellerAdapter.updateOne(
      { id: seller._id || seller.sellerId, changes: seller as Partial<SellerSummary> },
      state
    );
    return {
      ...updatedState,
      currentSeller: seller,
      actionLoading: false,
      actionSuccess: true
    };
  }),
  on(SellerActions.updateSellerProfileFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Update Commission Rate
  on(SellerActions.updateCommissionRate, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(SellerActions.updateCommissionRateSuccess, (state, { sellerId, commissionRate }) => ({
    ...state,
    currentSeller: state.currentSeller?._id === sellerId || state.currentSeller?.sellerId === sellerId
      ? { ...state.currentSeller, commissionRate }
      : state.currentSeller,
    actionLoading: false,
    actionSuccess: true
  })),
  on(SellerActions.updateCommissionRateFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Set Selected Seller
  on(SellerActions.setSelectedSeller, (state, { sellerId }) => ({
    ...state,
    selectedSellerId: sellerId
  })),

  // Clear State
  on(SellerActions.clearSellerState, () => initialState),

  on(SellerActions.clearSellerError, (state) => ({
    ...state,
    error: null,
    actionError: null
  })),

  // Set/Clear Filters
  on(SellerActions.setSellerFilters, (state, { filters }) => ({
    ...state,
    filters
  })),

  on(SellerActions.clearSellerFilters, (state) => ({
    ...state,
    filters: {}
  }))
);
