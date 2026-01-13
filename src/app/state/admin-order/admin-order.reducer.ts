// ============================================
// ADMIN ORDER STATE REDUCER
// Admin Order Monitoring NgRx Reducer
// ============================================

import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import {
  AdminOrder,
  AdminOrderFilters,
  DelayedOrder,
  SlaViolation,
  SlaViolationSummary,
  SlaConfig,
  SellerOrderStats,
  Pagination
} from '../../core/models/admin-order.model';
import * as AdminOrderActions from './admin-order.actions';

// ============================================
// STATE INTERFACE
// ============================================

export interface AdminOrderState extends EntityState<AdminOrder> {
  selectedOrderId: string | null;
  currentOrder: AdminOrder | null;
  delayedOrders: DelayedOrder[];
  slaViolations: SlaViolation[];
  slaViolationSummary: SlaViolationSummary | null;
  slaConfig: SlaConfig | null;
  sellerStats: { [sellerId: string]: SellerOrderStats };
  pagination: Pagination | null;
  filters: AdminOrderFilters;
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

export const adminOrderAdapter: EntityAdapter<AdminOrder> = createEntityAdapter<AdminOrder>({
  selectId: (order: AdminOrder) => order._id || order.orderNumber
});

// ============================================
// INITIAL STATE
// ============================================

export const initialState: AdminOrderState = adminOrderAdapter.getInitialState({
  selectedOrderId: null,
  currentOrder: null,
  delayedOrders: [],
  slaViolations: [],
  slaViolationSummary: null,
  slaConfig: null,
  sellerStats: {},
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

export const adminOrderReducer = createReducer(
  initialState,

  // Load Orders
  on(AdminOrderActions.loadAdminOrders, (state, { filters }) => ({
    ...state,
    filters: filters || {},
    loading: true,
    error: null
  })),
  on(AdminOrderActions.loadAdminOrdersSuccess, (state, { orders, pagination }) =>
    adminOrderAdapter.setAll(orders, {
      ...state,
      pagination,
      loading: false,
      success: true
    })
  ),
  on(AdminOrderActions.loadAdminOrdersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Order By ID
  on(AdminOrderActions.loadAdminOrderById, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AdminOrderActions.loadAdminOrderByIdSuccess, (state, { order }) => ({
    ...state,
    currentOrder: order,
    selectedOrderId: order._id || order.orderNumber,
    loading: false,
    success: true
  })),
  on(AdminOrderActions.loadAdminOrderByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Delayed Orders
  on(AdminOrderActions.loadDelayedOrders, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AdminOrderActions.loadDelayedOrdersSuccess, (state, { orders, slaConfig, pagination }) => ({
    ...state,
    delayedOrders: orders,
    slaConfig,
    pagination,
    loading: false,
    success: true
  })),
  on(AdminOrderActions.loadDelayedOrdersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load SLA Violations
  on(AdminOrderActions.loadSlaViolations, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AdminOrderActions.loadSlaViolationsSuccess, (state, { violations, summary }) => ({
    ...state,
    slaViolations: violations,
    slaViolationSummary: summary,
    loading: false,
    success: true
  })),
  on(AdminOrderActions.loadSlaViolationsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Seller Order Stats
  on(AdminOrderActions.loadSellerOrderStats, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AdminOrderActions.loadSellerOrderStatsSuccess, (state, { sellerId, stats }) => ({
    ...state,
    sellerStats: { ...state.sellerStats, [sellerId]: stats },
    loading: false,
    success: true
  })),
  on(AdminOrderActions.loadSellerOrderStatsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Update Order Status
  on(AdminOrderActions.updateAdminOrderStatus, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(AdminOrderActions.updateAdminOrderStatusSuccess, (state, { orderId, status }) => {
    const updatedState = adminOrderAdapter.updateOne(
      { id: orderId, changes: { orderStatus: status as any } },
      state
    );
    return {
      ...updatedState,
      currentOrder: state.currentOrder?._id === orderId
        ? { ...state.currentOrder, orderStatus: status as any }
        : state.currentOrder,
      actionLoading: false,
      actionSuccess: true
    };
  }),
  on(AdminOrderActions.updateAdminOrderStatusFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Notify Seller
  on(AdminOrderActions.notifySeller, (state) => ({
    ...state,
    actionLoading: true,
    actionError: null
  })),
  on(AdminOrderActions.notifySellerSuccess, (state) => ({
    ...state,
    actionLoading: false,
    actionSuccess: true
  })),
  on(AdminOrderActions.notifySellerFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    actionSuccess: false,
    actionError: error
  })),

  // Set Selected Order
  on(AdminOrderActions.setSelectedAdminOrder, (state, { orderId }) => ({
    ...state,
    selectedOrderId: orderId
  })),

  // Clear State
  on(AdminOrderActions.clearAdminOrderState, () => initialState),

  on(AdminOrderActions.clearAdminOrderError, (state) => ({
    ...state,
    error: null,
    actionError: null
  })),

  // Set/Clear Filters
  on(AdminOrderActions.setAdminOrderFilters, (state, { filters }) => ({
    ...state,
    filters
  })),

  on(AdminOrderActions.clearAdminOrderFilters, (state) => ({
    ...state,
    filters: {}
  }))
);
