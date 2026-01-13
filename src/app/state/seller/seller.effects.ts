// ============================================
// SELLER STATE EFFECTS
// Admin Seller Module NgRx Effects
// ============================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, switchMap } from 'rxjs/operators';
import { AdminSellerService } from '../../core/services/admin-seller.service';
import * as SellerActions from './seller.actions';

@Injectable()
export class SellerEffects {
  private actions$ = inject(Actions);
  private adminSellerService = inject(AdminSellerService);

  // ============================================
  // LOAD SELLERS
  // ============================================

  loadSellers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SellerActions.loadSellers),
      switchMap(({ filters }) =>
        this.adminSellerService.getSellers(filters).pipe(
          map(response => SellerActions.loadSellersSuccess({
            sellers: response.data.sellers,
            pagination: response.data.pagination
          })),
          catchError(error => of(SellerActions.loadSellersFailure({
            error: error?.error?.message || error?.message || 'Failed to load sellers'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD PENDING APPROVAL SELLERS
  // ============================================

  loadPendingApprovalSellers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SellerActions.loadPendingApprovalSellers),
      switchMap(() =>
        this.adminSellerService.getPendingApprovalSellers().pipe(
          map(response => SellerActions.loadPendingApprovalSellersSuccess({
            sellers: response.data.sellers,
            pagination: response.data.pagination
          })),
          catchError(error => of(SellerActions.loadPendingApprovalSellersFailure({
            error: error?.error?.message || error?.message || 'Failed to load pending approval sellers'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD SELLER BY ID
  // ============================================

  loadSellerById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SellerActions.loadSellerById),
      switchMap(({ id }) =>
        this.adminSellerService.getSellerById(id).pipe(
          map(response => SellerActions.loadSellerByIdSuccess({
            seller: response.data.seller
          })),
          catchError(error => of(SellerActions.loadSellerByIdFailure({
            error: error?.error?.message || error?.message || 'Failed to load seller'
          })))
        )
      )
    )
  );

  // ============================================
  // APPROVE SELLER
  // ============================================

  approveSeller$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SellerActions.approveSeller),
      mergeMap(({ id, data }) =>
        this.adminSellerService.approveSeller(id, data).pipe(
          map(response => SellerActions.approveSellerSuccess({
            sellerId: response.data.seller.sellerId || response.data.seller._id,
            isApproved: response.data.seller.isApproved
          })),
          catchError(error => of(SellerActions.approveSellerFailure({
            error: error?.error?.message || error?.message || 'Failed to approve seller'
          })))
        )
      )
    )
  );

  // ============================================
  // REJECT SELLER
  // ============================================

  rejectSeller$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SellerActions.rejectSeller),
      mergeMap(({ id, data }) =>
        this.adminSellerService.rejectSeller(id, data).pipe(
          map(response => SellerActions.rejectSellerSuccess({
            sellerId: response.data.seller.sellerId || response.data.seller._id,
            isApproved: response.data.seller.isApproved,
            rejectionReason: response.data.seller.rejectionReason || data.reason
          })),
          catchError(error => of(SellerActions.rejectSellerFailure({
            error: error?.error?.message || error?.message || 'Failed to reject seller'
          })))
        )
      )
    )
  );

  // ============================================
  // VERIFY KYC DOCUMENT
  // ============================================

  verifyKycDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SellerActions.verifyKycDocument),
      mergeMap(({ sellerId, docType, data }) =>
        this.adminSellerService.verifyKycDocument(sellerId, docType, data).pipe(
          map(response => SellerActions.verifyKycDocumentSuccess({
            sellerId,
            docType,
            verificationStatus: response.data.document.verificationStatus
          })),
          catchError(error => of(SellerActions.verifyKycDocumentFailure({
            error: error?.error?.message || error?.message || 'Failed to verify KYC document'
          })))
        )
      )
    )
  );

  // ============================================
  // UPDATE SELLER STATUS
  // ============================================

  updateSellerStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SellerActions.updateSellerStatus),
      mergeMap(({ id, data }) =>
        this.adminSellerService.updateSellerStatus(id, data).pipe(
          map(response => SellerActions.updateSellerStatusSuccess({
            sellerId: response.data.seller._id,
            status: response.data.seller.status
          })),
          catchError(error => of(SellerActions.updateSellerStatusFailure({
            error: error?.error?.message || error?.message || 'Failed to update seller status'
          })))
        )
      )
    )
  );

  // ============================================
  // UPDATE SELLER PROFILE
  // ============================================

  updateSellerProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SellerActions.updateSellerProfile),
      mergeMap(({ id, data }) =>
        this.adminSellerService.updateSellerProfile(id, data).pipe(
          map(response => SellerActions.updateSellerProfileSuccess({
            seller: response.data.seller
          })),
          catchError(error => of(SellerActions.updateSellerProfileFailure({
            error: error?.error?.message || error?.message || 'Failed to update seller profile'
          })))
        )
      )
    )
  );

  // ============================================
  // UPDATE COMMISSION RATE
  // ============================================

  updateCommissionRate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SellerActions.updateCommissionRate),
      mergeMap(({ id, data }) =>
        this.adminSellerService.updateCommissionRate(id, data).pipe(
          map(response => SellerActions.updateCommissionRateSuccess({
            sellerId: response.data.sellerId,
            commissionRate: response.data.commissionRate
          })),
          catchError(error => of(SellerActions.updateCommissionRateFailure({
            error: error?.error?.message || error?.message || 'Failed to update commission rate'
          })))
        )
      )
    )
  );
}
