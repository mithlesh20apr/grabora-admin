// Shipment Status Types
export type ShipmentStatus = 
  | 'NEW' 
  | 'READY_TO_SHIP' 
  | 'PICKED_UP' 
  | 'IN_TRANSIT' 
  | 'OUT_FOR_DELIVERY' 
  | 'DELIVERED' 
  | 'CANCELLED' 
  | 'RTO_INITIATED' 
  | 'RTO_DELIVERED';

// Order Timeline Status
export type OrderTimelineStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'packed' 
  | 'shipped' 
  | 'out_for_delivery' 
  | 'delivered' 
  | 'cancelled';

// Pincode Zone
export type PincodeZone = 'local' | 'zonal' | 'metro' | 'roi' | 'special' | 'north' | 'south' | 'east' | 'west' | 'central';

// Shipment Item
export interface ShipmentItem {
  productId: string;
  name: string;
  sku?: string;
  quantity: number;
  price: number;
  weight?: number;
}

// Shipping Address
export interface ShippingAddress {
  address: string;
  address2?: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
}

// Package Details
export interface PackageDetails {
  weight: number;
  length: number;
  width: number;
  height: number;
}

// Shipment Interface
export interface Shipment {
  _id?: string;
  orderId: string;
  shiprocketOrderId?: string;
  shipmentId?: string;
  awbCode?: string;
  courierName?: string;
  courierId?: number;
  status: ShipmentStatus;
  labelUrl?: string;
  invoiceUrl?: string;
  pickupScheduled?: boolean;
  pickupDate?: Date | string;
  estimatedDelivery?: Date | string;
  expectedDelivery?: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  // Order details
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  shippingAddress?: ShippingAddress;
  items?: ShipmentItem[];
  orderAmount?: number;
  orderDate?: Date | string;
  paymentMode?: 'prepaid' | 'cod';
  // Charges
  shippingCharges?: number;
  codCharges?: number;
  // Package info
  packageDetails?: PackageDetails;
}

// Create Shipment Request/Response
export interface CreateShipmentRequest {
  orderId: string;
}

export interface CreateShipmentResponse {
  orderId: string;
  shiprocketOrderId: string;
  shipmentId: string;
  status: ShipmentStatus;
}

// Assign Courier Request/Response
export interface AssignCourierRequest {
  shipmentId: string;
  courierId: number;
}

export interface AssignCourierResponse {
  awbCode: string;
  courierName: string;
  success: boolean;
}

// Courier Option
export interface CourierOption {
  courierId: number;
  courierName: string;
  rate: number;
  etd: string; // Estimated delivery days
  codAvailable: boolean;
  rating: number;
}

// Request Pickup Request
export interface RequestPickupRequest {
  shipmentId: string;
}

// Generate Label Request/Response
export interface GenerateLabelRequest {
  shipmentId: string;
}

export interface GenerateLabelResponse {
  labelUrl: string;
  success: boolean;
}

// Generate Invoice Request/Response
export interface GenerateInvoiceRequest {
  shiprocketOrderId: string;
}

export interface GenerateInvoiceResponse {
  invoiceUrl: string;
  success: boolean;
}

// Cancel Shipment Request
export interface CancelShipmentRequest {
  shiprocketOrderId?: string;
  shipmentId?: string;
  orderId?: string;
}

// Pickup Location
export interface PickupLocation {
  id: number;
  name: string;
  email?: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault?: boolean;
}

// Tracking Timeline Item
export interface TrackingTimelineItem {
  status: string;
  timestamp: string;
  completed: boolean;
  current?: boolean;
  date?: Date | string;
  location?: string;
  remarks?: string;
  description?: string;
}

// Track Order Response
export interface TrackOrderResponse {
  success: boolean;
  message?: string;
  orderId: string;
  currentStatus: string;
  awbCode?: string;
  courierName?: string;
  expectedDelivery?: string;
  orderStatus: string;
  paymentStatus: string;
  shipment?: {
    shipmentId: string;
    awbCode: string;
    carrier: string;
    status: string;
  };
  deliveryAddress?: {
    name: string;
    city: string;
    state: string;
    pincode: string;
  };
  timeline: TrackingTimelineItem[];
  items: { name: string; quantity: number; sku?: string; image?: string }[];
}

// Track Shipment Response
export interface TrackShipmentResponse {
  shipmentId: string;
  awbCode?: string;
  status: string;
  currentStatus: string;
  currentLocation?: string;
  orderId?: string;
  courierName?: string;
  expectedDelivery?: string;
  activities?: TrackingActivity[];
  trackingHistory?: TrackingActivity[];
}

// Tracking Activity
export interface TrackingActivity {
  date: string;
  status: string;
  location?: string;
  description?: string;
  remarks?: string;
}

// Pincode Interface
export interface Pincode {
  _id?: string;
  pincode: string;
  city?: string;
  state?: string;
  zone?: PincodeZone;
  isServiceable: boolean;
  codAvailable?: boolean;
  prepaidAvailable?: boolean;
  deliveryDays?: number;
  shippingCharges?: number;
  freeShippingAbove?: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

// Add/Update Pincode Request
export interface PincodeRequest {
  pincode: string;
  city?: string;
  state?: string;
  zone?: PincodeZone;
  isServiceable: boolean;
  codAvailable?: boolean;
  prepaidAvailable?: boolean;
  deliveryDays?: number;
  shippingCharges?: number;
  freeShippingAbove?: number;
}

// Export alias for backward compatibility
export type AddPincodeRequest = PincodeRequest;

// Bulk Upload Pincodes Request
export interface BulkPincodeRequest {
  pincodes: PincodeRequest[];
}

// Bulk Upload Response
export interface BulkPincodeResponse {
  inserted: number;
  modified: number;
  total: number;
}

// Pincode List Response
export interface PincodeListResponse {
  success: boolean;
  message: string;
  data: {
    pincodes: Pincode[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      pages: number;
    };
  };
}

// Shipment List Response
export interface ShipmentListResponse {
  success: boolean;
  message: string;
  data: {
    shipments: Shipment[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      pages: number;
    };
  };
}

// API Response wrapper
export interface DeliveryApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}
