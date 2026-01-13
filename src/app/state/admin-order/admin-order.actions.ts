// ============================================
// ADMIN ORDER STATE ACTIONS
// Admin Order Monitoring NgRx Actions
// ============================================

import { createAction, props } from '@ngrx/store';
import {
  AdminOrder,
  AdminOrderFilters,
  AdminUpdateOrderStatusRequest,
  NotifySellerRequest,
  DelayedOrder,
  SlaViolation,
  SlaViolationSummary,
  SlaConfig,
  SellerOrderStats,
  Pagination
} from '../../core/models/admin-order.model';

// ============================================
// LOAD ORDERS
// ============================================

export const loadAdminOrders = createAction(
  '[Admin Order] Load Orders',
  props<{ filters?: AdminOrderFilters }>()
);

export const loadAdminOrdersSuccess = createAction(
  '[Admin Order] Load Orders Success',
  props<{ orders: AdminOrder[]; pagination: Pagination }>()
);

export const loadAdminOrdersFailure = createAction(
  '[Admin Order] Load Orders Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD ORDER BY ID
// ============================================

export const loadAdminOrderById = createAction(
  '[Admin Order] Load Order By ID',
  props<{ id: string }>()
);

export const loadAdminOrderByIdSuccess = createAction(
  '[Admin Order] Load Order By ID Success',
  props<{ order: AdminOrder }>()
);

export const loadAdminOrderByIdFailure = createAction(
  '[Admin Order] Load Order By ID Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD DELAYED ORDERS
// ============================================

export const loadDelayedOrders = createAction(
  '[Admin Order] Load Delayed Orders'
);

export const loadDelayedOrdersSuccess = createAction(
  '[Admin Order] Load Delayed Orders Success',
  props<{ orders: DelayedOrder[]; slaConfig: SlaConfig; pagination: Pagination }>()
);

export const loadDelayedOrdersFailure = createAction(
  '[Admin Order] Load Delayed Orders Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD SLA VIOLATIONS
// ============================================

export const loadSlaViolations = createAction(
  '[Admin Order] Load SLA Violations'
);

export const loadSlaViolationsSuccess = createAction(
  '[Admin Order] Load SLA Violations Success',
  props<{ violations: SlaViolation[]; summary: SlaViolationSummary }>()
);

export const loadSlaViolationsFailure = createAction(
  '[Admin Order] Load SLA Violations Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD SELLER ORDER STATS
// ============================================

export const loadSellerOrderStats = createAction(
  '[Admin Order] Load Seller Order Stats',
  props<{ sellerId: string }>()
);

export const loadSellerOrderStatsSuccess = createAction(
  '[Admin Order] Load Seller Order Stats Success',
  props<{ sellerId: string; stats: SellerOrderStats }>()
);

export const loadSellerOrderStatsFailure = createAction(
  '[Admin Order] Load Seller Order Stats Failure',
  props<{ error: string }>()
);

// ============================================
// UPDATE ORDER STATUS
// ============================================

export const updateAdminOrderStatus = createAction(
  '[Admin Order] Update Order Status',
  props<{ id: string; data: AdminUpdateOrderStatusRequest }>()
);

export const updateAdminOrderStatusSuccess = createAction(
  '[Admin Order] Update Order Status Success',
  props<{ orderId: string; orderNumber: string; previousStatus: string; status: string }>()
);

export const updateAdminOrderStatusFailure = createAction(
  '[Admin Order] Update Order Status Failure',
  props<{ error: string }>()
);

// ============================================
// NOTIFY SELLER
// ============================================

export const notifySeller = createAction(
  '[Admin Order] Notify Seller',
  props<{ id: string; data: NotifySellerRequest }>()
);

export const notifySellerSuccess = createAction(
  '[Admin Order] Notify Seller Success',
  props<{ sellerId: string; storeName: string; orderNumber: string }>()
);

export const notifySellerFailure = createAction(
  '[Admin Order] Notify Seller Failure',
  props<{ error: string }>()
);

// ============================================
// SET SELECTED ORDER
// ============================================

export const setSelectedAdminOrder = createAction(
  '[Admin Order] Set Selected Order',
  props<{ orderId: string | null }>()
);

// ============================================
// CLEAR STATE
// ============================================

export const clearAdminOrderState = createAction(
  '[Admin Order] Clear State'
);

export const clearAdminOrderError = createAction(
  '[Admin Order] Clear Error'
);

// ============================================
// SET FILTERS
// ============================================

export const setAdminOrderFilters = createAction(
  '[Admin Order] Set Filters',
  props<{ filters: AdminOrderFilters }>()
);

export const clearAdminOrderFilters = createAction(
  '[Admin Order] Clear Filters'
);
