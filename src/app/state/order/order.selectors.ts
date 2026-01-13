import { createFeatureSelector, createSelector } from '@ngrx/store';
import { OrderState, orderAdapter } from './order.reducer';
import { OrderStatus, PaymentStatus } from '../../core/models/order.model';

export const selectOrderState = createFeatureSelector<OrderState>('orders');

export const {
  selectIds: selectOrderIds,
  selectEntities: selectOrderEntities,
  selectAll: selectAllOrders,
  selectTotal: selectTotalOrders,
} = orderAdapter.getSelectors(selectOrderState);

export const selectCurrentOrder = createSelector(
  selectOrderState,
  (state: OrderState) => state.currentOrder
);

export const selectOrderLoading = createSelector(
  selectOrderState,
  (state: OrderState) => state.loading
);

export const selectOrderSuccess = createSelector(
  selectOrderState,
  (state: OrderState) => state.success
);

export const selectOrderError = createSelector(
  selectOrderState,
  (state: OrderState) => state.error
);

export const selectOrderById = (id: string) =>
  createSelector(selectOrderEntities, (entities) => entities[id]);

export const selectOrderByOrderId = (orderId: string) =>
  createSelector(selectAllOrders, (orders) =>
    orders.find((order) => order.orderId === orderId)
  );

export const selectOrdersByUserId = (userId: string) =>
  createSelector(selectAllOrders, (orders) =>
    orders.filter((order) => order.userId === userId)
  );

export const selectOrdersByStatus = (status: OrderStatus) =>
  createSelector(selectAllOrders, (orders) =>
    orders.filter((order) => order.status === status)
  );

export const selectOrdersByPaymentStatus = (paymentStatus: PaymentStatus) =>
  createSelector(selectAllOrders, (orders) =>
    orders.filter((order) => order.paymentStatus === paymentStatus)
  );

export const selectPendingOrders = createSelector(selectAllOrders, (orders) =>
  orders.filter((order) => order.status === 'pending')
);

export const selectConfirmedOrders = createSelector(selectAllOrders, (orders) =>
  orders.filter((order) => order.status === 'confirmed')
);

export const selectShippedOrders = createSelector(selectAllOrders, (orders) =>
  orders.filter((order) => order.status === 'shipped')
);

export const selectDeliveredOrders = createSelector(selectAllOrders, (orders) =>
  orders.filter((order) => order.status === 'delivered')
);

export const selectUnpaidOrders = createSelector(selectAllOrders, (orders) =>
  orders.filter((order) => order.paymentStatus === 'pending')
);

export const selectOrderTotalItems = createSelector(
  selectCurrentOrder,
  (order) => {
    if (!order || !order.items) return 0;
    return order.items.reduce((sum: number, item: any) => sum + item.qty, 0);
  }
);

export const selectOrderSubtotal = createSelector(
  selectCurrentOrder,
  (order) => order?.subtotal || 0
);

export const selectOrderTotalAmount = createSelector(
  selectCurrentOrder,
  (order) => order?.totalAmount || 0
);
