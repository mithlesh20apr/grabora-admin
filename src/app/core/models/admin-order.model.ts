// ============================================
// ADMIN ORDER MONITORING MODELS
// Admin Orders Module - Part 4
// ============================================

import { Pagination, ApiResponse, SellerReference } from './seller.model';
export type { Pagination };

// Order Status Types (Extended for Admin)
export type AdminOrderStatus = 'pending' | 'confirmed' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';
export type SlaSeverity = 'low' | 'medium' | 'high' | 'critical';
export type ViolationType = 'dispatch_delay' | 'delivery_delay' | 'cancellation_breach' | 'return_breach';

// User Reference (for populated fields)
export interface UserReference {
  _id?: string;
  fullName: string;
  email: string;
  phone?: string;
}

// SLA Status Interface
export interface SlaStatus {
  compliant: boolean;
  message: string;
  severity: SlaSeverity;
  breached?: boolean;
  remainingHours?: number;
  breachHours?: number;
}

// Admin Order Interface
export interface AdminOrder {
  _id: string;
  orderNumber: string;
  orderId?: string;
  totalAmount: number;
  orderStatus: AdminOrderStatus;
  paymentStatus?: string;
  sellerId: SellerReference;
  userId: UserReference;
  isDelayed: boolean;
  delayHours?: number;
  slaStatus: SlaStatus;
  items?: Array<{
    productId: string;
    name: string;
    qty: number;
    price: number;
    image?: string;
  }>;
  address?: {
    name: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
    phone: string;
  };
  fulfillment?: {
    trackingId?: string;
    carrier?: string;
    courierName?: string;
    awbCode?: string;
    shippedAt?: string;
    deliveredAt?: string;
  };
  createdAt: string;
  updatedAt?: string;
}

// Delayed Order Interface
export interface DelayedOrder {
  _id: string;
  orderNumber: string;
  delayHours: number;
  severity: SlaSeverity;
  sellerId: SellerReference & { mobile?: string };
  expectedDispatch?: string;
  createdAt: string;
}

// SLA Violation Interface
export interface SlaViolation {
  type: ViolationType;
  severity: SlaSeverity;
  order: {
    _id: string;
    orderNumber: string;
    createdAt?: string;
  };
  seller: SellerReference;
  delayHours: number;
  message: string;
}

// SLA Violation Summary
export interface SlaViolationSummary {
  total: number;
  bySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

// SLA Config Interface
export interface SlaConfig {
  maxDispatchHours: number;
  maxDeliveryDays?: number;
  cancellationLimit?: number;
  returnLimit?: number;
}

// Seller Order Stats Interface
export interface SellerOrderStats {
  period: string;
  totalOrders: number;
  byStatus: {
    [key: string]: {
      count: number;
      value?: number;
    };
  };
  revenue: number;
  avgOrderValue: number;
  slaCompliance: {
    cancellationRate: number;
    cancellationLimit: number;
    cancellationCompliant: boolean;
    returnRate: number;
    returnLimit: number;
    returnCompliant: boolean;
  };
  dailyOrders: Array<{
    _id: string;
    count: number;
    value: number;
  }>;
}

// ============================================
// REQUEST DTOs
// ============================================

// Admin Order List Filters
export interface AdminOrderFilters {
  page?: number;
  limit?: number;
  sellerId?: string;
  status?: AdminOrderStatus;
  delayed?: boolean;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: number;
}

// Update Order Status Request
export interface AdminUpdateOrderStatusRequest {
  status: AdminOrderStatus;
  reason?: string;
}

// Notify Seller Request
export interface NotifySellerRequest {
  message: string;
}

// ============================================
// RESPONSE INTERFACES
// ============================================

// Admin Orders List Response Data
export interface AdminOrdersListData {
  orders: AdminOrder[];
  pagination: Pagination;
}

// Delayed Orders Response Data
export interface DelayedOrdersData {
  orders: DelayedOrder[];
  slaConfig: SlaConfig;
  pagination: Pagination;
}

// SLA Violations Response Data
export interface SlaViolationsData {
  violations: SlaViolation[];
  summary: SlaViolationSummary;
}

// Seller Order Stats Response Data
export interface SellerOrderStatsData extends SellerOrderStats {}

// Order Status Update Response Data
export interface OrderStatusUpdateData {
  order: {
    _id: string;
    orderNumber: string;
    previousStatus: AdminOrderStatus;
    status: AdminOrderStatus;
  };
}

// Notify Seller Response Data
export interface NotifySellerData {
  seller: {
    sellerId: string;
    storeName: string;
    email: string;
  };
  orderNumber: string;
}

// ============================================
// TYPE ALIASES FOR RESPONSES
// ============================================

export type AdminOrdersListResponse = ApiResponse<AdminOrdersListData>;
export type DelayedOrdersResponse = ApiResponse<DelayedOrdersData>;
export type SlaViolationsResponse = ApiResponse<SlaViolationsData>;
export type SellerOrderStatsResponse = ApiResponse<SellerOrderStatsData>;
export type AdminOrderStatusResponse = ApiResponse<OrderStatusUpdateData>;
export type NotifySellerResponse = ApiResponse<NotifySellerData>;
