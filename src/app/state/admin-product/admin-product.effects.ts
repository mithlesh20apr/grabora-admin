// ============================================
// ADMIN PRODUCT STATE EFFECTS
// Admin Product Moderation NgRx Effects
// ============================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, switchMap } from 'rxjs/operators';
import { AdminProductService } from '../../core/services/admin-product.service';
import * as AdminProductActions from './admin-product.actions';

@Injectable()
export class AdminProductEffects {
  private actions$ = inject(Actions);
  private adminProductService = inject(AdminProductService);

  // ============================================
  // LOAD PRODUCTS
  // ============================================

  loadAdminProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminProductActions.loadAdminProducts),
      switchMap(({ filters }) =>
        this.adminProductService.getProducts(filters).pipe(
          map(response => AdminProductActions.loadAdminProductsSuccess({
            products: response.data.products,
            pagination: response.data.pagination
          })),
          catchError(error => of(AdminProductActions.loadAdminProductsFailure({
            error: error?.error?.message || error?.message || 'Failed to load products'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD PENDING PRODUCTS
  // ============================================

  loadPendingProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminProductActions.loadPendingProducts),
      switchMap(() =>
        this.adminProductService.getPendingProducts().pipe(
          map(response => AdminProductActions.loadPendingProductsSuccess({
            products: response.data.products,
            total: response.data.total
          })),
          catchError(error => of(AdminProductActions.loadPendingProductsFailure({
            error: error?.error?.message || error?.message || 'Failed to load pending products'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD PRODUCT BY ID
  // ============================================

  loadAdminProductById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminProductActions.loadAdminProductById),
      switchMap(({ id }) =>
        this.adminProductService.getProductById(id).pipe(
          map(response => AdminProductActions.loadAdminProductByIdSuccess({
            product: response.data.product
          })),
          catchError(error => of(AdminProductActions.loadAdminProductByIdFailure({
            error: error?.error?.message || error?.message || 'Failed to load product'
          })))
        )
      )
    )
  );

  // ============================================
  // APPROVE PRODUCT
  // ============================================

  approveProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminProductActions.approveProduct),
      mergeMap(({ id, data }) =>
        this.adminProductService.approveProduct(id, data).pipe(
          map(response => AdminProductActions.approveProductSuccess({
            product: response.data.product
          })),
          catchError(error => of(AdminProductActions.approveProductFailure({
            error: error?.error?.message || error?.message || 'Failed to approve product'
          })))
        )
      )
    )
  );

  // ============================================
  // REJECT PRODUCT
  // ============================================

  rejectProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminProductActions.rejectProduct),
      mergeMap(({ id, data }) =>
        this.adminProductService.rejectProduct(id, data).pipe(
          map(response => AdminProductActions.rejectProductSuccess({
            product: response.data.product
          })),
          catchError(error => of(AdminProductActions.rejectProductFailure({
            error: error?.error?.message || error?.message || 'Failed to reject product'
          })))
        )
      )
    )
  );

  // ============================================
  // FLAG PRODUCT
  // ============================================

  flagProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminProductActions.flagProduct),
      mergeMap(({ id, data }) =>
        this.adminProductService.flagProduct(id, data).pipe(
          map(response => AdminProductActions.flagProductSuccess({
            product: response.data.product
          })),
          catchError(error => of(AdminProductActions.flagProductFailure({
            error: error?.error?.message || error?.message || 'Failed to flag product'
          })))
        )
      )
    )
  );

  // ============================================
  // BULK APPROVE PRODUCTS
  // ============================================

  bulkApproveProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminProductActions.bulkApproveProducts),
      mergeMap(({ data }) =>
        this.adminProductService.bulkApproveProducts(data).pipe(
          map(response => AdminProductActions.bulkApproveProductsSuccess({
            result: response.data
          })),
          catchError(error => of(AdminProductActions.bulkApproveProductsFailure({
            error: error?.error?.message || error?.message || 'Failed to bulk approve products'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD PRICE ANOMALIES
  // ============================================

  loadPriceAnomalies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminProductActions.loadPriceAnomalies),
      switchMap(() =>
        this.adminProductService.getPriceAnomalies().pipe(
          map(response => AdminProductActions.loadPriceAnomaliesSuccess({
            anomalies: response.data.anomalies
          })),
          catchError(error => of(AdminProductActions.loadPriceAnomaliesFailure({
            error: error?.error?.message || error?.message || 'Failed to load price anomalies'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD PRODUCT STATS
  // ============================================

  loadProductStats$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminProductActions.loadProductStats),
      switchMap(() =>
        this.adminProductService.getProductStats().pipe(
          map(response => AdminProductActions.loadProductStatsSuccess({
            stats: response.data
          })),
          catchError(error => of(AdminProductActions.loadProductStatsFailure({
            error: error?.error?.message || error?.message || 'Failed to load product stats'
          })))
        )
      )
    )
  );
}
