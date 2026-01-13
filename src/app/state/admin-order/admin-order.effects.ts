// ============================================
// ADMIN ORDER STATE EFFECTS
// Admin Order Monitoring NgRx Effects
// ============================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, switchMap } from 'rxjs/operators';
import { AdminOrderService } from '../../core/services/admin-order.service';
import * as AdminOrderActions from './admin-order.actions';

@Injectable()
export class AdminOrderEffects {
  private actions$ = inject(Actions);
  private adminOrderService = inject(AdminOrderService);

  // ============================================
  // LOAD ORDERS
  // ============================================

  loadAdminOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminOrderActions.loadAdminOrders),
      switchMap(({ filters }) =>
        this.adminOrderService.getOrders(filters).pipe(
          map(response => AdminOrderActions.loadAdminOrdersSuccess({
            orders: response.data.orders,
            pagination: response.data.pagination
          })),
          catchError(error => of(AdminOrderActions.loadAdminOrdersFailure({
            error: error?.error?.message || error?.message || 'Failed to load orders'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD ORDER BY ID
  // ============================================

  loadAdminOrderById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminOrderActions.loadAdminOrderById),
      switchMap(({ id }) =>
        this.adminOrderService.getOrderById(id).pipe(
          map(response => AdminOrderActions.loadAdminOrderByIdSuccess({
            order: response.data.order
          })),
          catchError(error => of(AdminOrderActions.loadAdminOrderByIdFailure({
            error: error?.error?.message || error?.message || 'Failed to load order'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD DELAYED ORDERS
  // ============================================

  loadDelayedOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminOrderActions.loadDelayedOrders),
      switchMap(() =>
        this.adminOrderService.getDelayedOrders().pipe(
          map(response => AdminOrderActions.loadDelayedOrdersSuccess({
            orders: response.data.orders,
            slaConfig: response.data.slaConfig,
            pagination: response.data.pagination
          })),
          catchError(error => of(AdminOrderActions.loadDelayedOrdersFailure({
            error: error?.error?.message || error?.message || 'Failed to load delayed orders'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD SLA VIOLATIONS
  // ============================================

  loadSlaViolations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminOrderActions.loadSlaViolations),
      switchMap(() =>
        this.adminOrderService.getSlaViolations().pipe(
          map(response => AdminOrderActions.loadSlaViolationsSuccess({
            violations: response.data.violations,
            summary: response.data.summary
          })),
          catchError(error => of(AdminOrderActions.loadSlaViolationsFailure({
            error: error?.error?.message || error?.message || 'Failed to load SLA violations'
          })))
        )
      )
    )
  );

  // ============================================
  // LOAD SELLER ORDER STATS
  // ============================================

  loadSellerOrderStats$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminOrderActions.loadSellerOrderStats),
      switchMap(({ sellerId }) =>
        this.adminOrderService.getSellerOrderStats(sellerId).pipe(
          map(response => AdminOrderActions.loadSellerOrderStatsSuccess({
            sellerId,
            stats: response.data
          })),
          catchError(error => of(AdminOrderActions.loadSellerOrderStatsFailure({
            error: error?.error?.message || error?.message || 'Failed to load seller order stats'
          })))
        )
      )
    )
  );

  // ============================================
  // UPDATE ORDER STATUS
  // ============================================

  updateAdminOrderStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminOrderActions.updateAdminOrderStatus),
      mergeMap(({ id, data }) =>
        this.adminOrderService.updateOrderStatus(id, data).pipe(
          map(response => AdminOrderActions.updateAdminOrderStatusSuccess({
            orderId: response.data.order._id,
            orderNumber: response.data.order.orderNumber,
            previousStatus: response.data.order.previousStatus,
            status: response.data.order.status
          })),
          catchError(error => of(AdminOrderActions.updateAdminOrderStatusFailure({
            error: error?.error?.message || error?.message || 'Failed to update order status'
          })))
        )
      )
    )
  );

  // ============================================
  // NOTIFY SELLER
  // ============================================

  notifySeller$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminOrderActions.notifySeller),
      mergeMap(({ id, data }) =>
        this.adminOrderService.notifySeller(id, data).pipe(
          map(response => AdminOrderActions.notifySellerSuccess({
            sellerId: response.data.seller.sellerId,
            storeName: response.data.seller.storeName,
            orderNumber: response.data.orderNumber
          })),
          catchError(error => of(AdminOrderActions.notifySellerFailure({
            error: error?.error?.message || error?.message || 'Failed to notify seller'
          })))
        )
      )
    )
  );
}
