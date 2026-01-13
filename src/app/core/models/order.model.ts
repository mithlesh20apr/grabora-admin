export interface OrderItem {
  productId?: string;
  variantId?: string; // Reference to selected variant
  sku: string;
  title: string;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  image?: string; // Product thumbnail image
}

export interface Address {
  label?: string;
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  phone: string;
}

export interface PaymentProvider {
  provider: string;
  providerOrderId?: string | null;
  providerPaymentId?: string | null;
}

export interface FulfillmentDimensions {
  length?: number;
  breadth?: number;
  height?: number;
}

export interface Fulfillment {
  warehouseId?: string;
  trackingId?: string;
  shiprocketOrderId?: string; // Shiprocket integration
  shipmentId?: string; // Shipment ID
  awbCode?: string; // AWB tracking code
  carrier?: string; // Carrier name
  courierName?: string; // Courier name
  status?: string; // Shipment status
  weight?: number; // Package weight
  dimensions?: FulfillmentDimensions; // { length, breadth, height }
  labelUrl?: string; // Shipping label URL
  invoiceUrl?: string; // Invoice URL
  pickupScheduled?: boolean; // Pickup scheduled flag
  pickupDate?: Date | string; // Pickup date
  deliveredAt?: Date | string; // Delivery timestamp
  cancelledAt?: Date | string; // Cancellation timestamp
}

export interface OrderCancellation {
  cancelledAt?: Date | string;
  cancelledBy?: string;
  reason?: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';

/**
 * Order interface matching backend schema
 * Backend schema reference:
 * - orderId: String, required, unique, indexed
 * - userId: ObjectId ref 'User', indexed (can be populated)
 * - items: Array of OrderItem
 * - subtotal: Number (calculated from items)
 * - discount: Number, default 0
 * - tax: Number, default 0
 * - shippingCharges: Number, default 0
 * - totalAmount: Number (calculated: subtotal - discount + tax + shippingCharges)
 * - currency: String, default 'INR'
 * - status: enum, default 'pending' (includes 'out_for_delivery')
 * - paymentStatus: enum, default 'pending' (includes 'partially_refunded')
 * - paymentProvider: { provider, providerOrderId, providerPaymentId }
 * - address: Address schema
 * - fulfillment: Extended with Shiprocket fields
 * - cancellation: { cancelledAt, cancelledBy, reason }
 * - notes: Admin notes field
 * - meta: Object (flexible metadata)
 */
export interface Order {
  _id?: string;
  orderId: string; // Required, unique, indexed
  userId: string | { _id: string; name?: string; email?: string; [key: string]: any }; // ObjectId or populated User
  items: OrderItem[]; // Required
  subtotal: number; // Calculated from items
  discount: number; // Default: 0
  tax: number; // Default: 0
  shippingCharges: number; // Default: 0
  totalAmount: number; // Calculated: subtotal - discount + tax + shippingCharges
  currency: string; // Default: 'INR'
  status: OrderStatus; // Default: 'pending'
  paymentStatus: PaymentStatus; // Default: 'pending'
  paymentProvider?: PaymentProvider; // { provider, providerOrderId, providerPaymentId }
  address: Address; // Required
  fulfillment?: Fulfillment; // Extended with Shiprocket integration fields
  cancellation?: OrderCancellation; // { cancelledAt, cancelledBy, reason }
  notes?: string; // Admin notes field
  meta?: any; // Flexible metadata object
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * DTO for creating orders
 * Backend requires:
 * - orderId: String (required, unique)
 * - paymentProvider: Object with provider field (required, must be object not string)
 * Backend will:
 * - Apply defaults (discount: 0, tax: 0, shippingCharges: 0, currency: 'INR', status: 'pending', paymentStatus: 'pending')
 * - Calculate totalAmount if not provided
 * - Create PaymentIntent and Razorpay/Stripe order if paymentProvider.provider is 'razorpay' or 'stripe'
 * - Returns: { order: Order, razorpay?: { orderId, amount, currency, key } }
 */
export interface OrderCreateDto {
  orderId: string; // Required - unique order identifier (e.g., 'ORD-20231205-XXXXX')
  userId: string; // Required (or extracted from req.user by backend)
  items: OrderItem[]; // Required
  subtotal: number; // Required - sum of item totalPrices
  discount?: number; // Optional, backend default: 0
  tax?: number; // Optional, backend default: 0
  shippingCharges?: number; // Optional, backend default: 0
  totalAmount: number; // Required - subtotal - discount + tax + shippingCharges
  currency?: string; // Optional, backend default: 'INR'
  status?: OrderStatus; // Optional, backend default: 'pending'
  paymentStatus?: PaymentStatus; // Optional, backend default: 'pending'
  paymentProvider: PaymentProvider; // Required - must be object with provider field, not string
  address: Address; // Required
  fulfillment?: Fulfillment; // Optional
  notes?: string; // Optional - Admin notes
  meta?: any; // Optional
}

export interface OrderUpdateDto {
  items?: OrderItem[];
  subtotal?: number;
  discount?: number;
  tax?: number;
  shippingCharges?: number;
  totalAmount?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentProvider?: PaymentProvider;
  address?: Address;
  fulfillment?: Fulfillment;
  cancellation?: OrderCancellation;
  notes?: string;
  meta?: any;
}

export interface OrderStatusUpdateDto {
  status: OrderStatus;
}

export interface OrderPaymentUpdateDto {
  paymentStatus: PaymentStatus;
  paymentProvider?: PaymentProvider;
}

export interface OrderFilters {
  userId?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  createdAfter?: string;
  createdBefore?: string;
}
