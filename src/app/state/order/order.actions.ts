import { createAction, props } from '@ngrx/store';
import { 
  Order, 
  OrderCreateDto, 
  OrderUpdateDto, 
  OrderStatusUpdateDto, 
  OrderPaymentUpdateDto, 
  OrderFilters 
} from '../../core/models/order.model';

// Load Orders
export const loadOrders = createAction(
  '[Order] Load Orders',
  props<{ filters?: OrderFilters }>()
);

export const loadOrdersSuccess = createAction(
  '[Order] Load Orders Success',
  props<{ orders: Order[] }>()
);

export const loadOrdersFailure = createAction(
  '[Order] Load Orders Failure',
  props<{ error: string }>()
);

// Load Order by ID
export const loadOrderById = createAction(
  '[Order] Load Order By ID',
  props<{ id: string }>()
);

export const loadOrderByIdSuccess = createAction(
  '[Order] Load Order By ID Success',
  props<{ order: Order }>()
);

export const loadOrderByIdFailure = createAction(
  '[Order] Load Order By ID Failure',
  props<{ error: string }>()
);

// Load Orders by User ID
export const createOrder = createAction(
  '[Order] Create Order',
  props<{ orderData: OrderCreateDto }>()
);

export const createOrderSuccess = createAction(
  '[Order] Create Order Success',
  props<{ order: Order; razorpay?: any }>()
);

export const createOrderFailure = createAction(
  '[Order] Create Order Failure',
  props<{ error: string }>()
);

// Update Order
export const updateOrder = createAction(
  '[Order] Update Order',
  props<{ id: string; orderData: OrderUpdateDto }>()
);

export const updateOrderSuccess = createAction(
  '[Order] Update Order Success',
  props<{ order: Order }>()
);

export const updateOrderFailure = createAction(
  '[Order] Update Order Failure',
  props<{ error: string }>()
);

// Cancel Order (DELETE - sets status to cancelled)
export const cancelOrder = createAction(
  '[Order] Cancel Order',
  props<{ id: string }>()
);

export const cancelOrderSuccess = createAction(
  '[Order] Cancel Order Success',
  props<{ id: string }>()
);

export const cancelOrderFailure = createAction(
  '[Order] Cancel Order Failure',
  props<{ error: string }>()
);

// Delete Order
export const deleteOrder = createAction(
  '[Order] Delete Order',
  props<{ id: string }>()
);

export const deleteOrderSuccess = createAction(
  '[Order] Delete Order Success',
  props<{ id: string }>()
);

export const deleteOrderFailure = createAction(
  '[Order] Delete Order Failure',
  props<{ error: string }>()
);
