import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Order } from '../../core/models/order.model';
import * as OrderActions from './order.actions';

export interface OrderState extends EntityState<Order> {
  selectedOrderId: string | null;
  currentOrder: Order | null;
  loading: boolean;
  success: boolean;
  error: string | null;
}

export const orderAdapter: EntityAdapter<Order> = createEntityAdapter<Order>({
  selectId: (order: Order) => order._id || order.orderId
});

export const initialState: OrderState = orderAdapter.getInitialState({
  selectedOrderId: null,
  currentOrder: null,
  loading: false,
  success: false,
  error: null
});

export const orderReducer = createReducer(
  initialState,

  // Load Orders
  on(OrderActions.loadOrders, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(OrderActions.loadOrdersSuccess, (state, { orders }) =>
    orderAdapter.setAll(orders, {
      ...state,
      loading: false,
      success: true
    })
  ),
  on(OrderActions.loadOrdersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Order by ID
  on(OrderActions.loadOrderById, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(OrderActions.loadOrderByIdSuccess, (state, { order }) =>
    orderAdapter.upsertOne(order, {
      ...state,
      currentOrder: order,
      selectedOrderId: order._id || order.orderId,
      loading: false,
      success: true
    })
  ),
  on(OrderActions.loadOrderByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load Orders by User ID
  on(OrderActions.createOrder, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(OrderActions.createOrderSuccess, (state, { order }) =>
    orderAdapter.addOne(order, {
      ...state,
      loading: false,
      success: true
    })
  ),
  on(OrderActions.createOrderFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Update Order
  on(OrderActions.updateOrder, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(OrderActions.updateOrderSuccess, (state, { order }) =>
    orderAdapter.updateOne(
      { id: order._id || order.orderId, changes: order },
      {
        ...state,
        currentOrder: order,
        loading: false,
        success: true
      }
    )
  ),
  on(OrderActions.updateOrderFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Cancel Order (DELETE - sets status to cancelled on backend)
  on(OrderActions.cancelOrder, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(OrderActions.cancelOrderSuccess, (state, { id }) =>
    orderAdapter.updateOne(
      { id, changes: { status: 'cancelled' as const } },
      {
        ...state,
        loading: false,
        success: true
      }
    )
  ),
  on(OrderActions.cancelOrderFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Delete Order
  on(OrderActions.deleteOrder, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(OrderActions.deleteOrderSuccess, (state, { id }) =>
    orderAdapter.removeOne(id, {
      ...state,
      currentOrder: null,
      loading: false,
      success: true
    })
  ),
  on(OrderActions.deleteOrderFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Error Handlers
  on(
    OrderActions.loadOrdersFailure,
    OrderActions.loadOrderByIdFailure,
    OrderActions.createOrderFailure,
    OrderActions.updateOrderFailure,
    OrderActions.cancelOrderFailure,
    OrderActions.deleteOrderFailure,
    (state, { error }) => ({
      ...state,
      loading: false,
      success: false,
      error
    })
  )
);
