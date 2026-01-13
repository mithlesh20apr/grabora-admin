export type PaymentIntentStatus = 'created' | 'authorized' | 'captured' | 'failed' | 'refunded';

export interface PaymentIntentMeta {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  description?: string;
  notes?: Record<string, any>;
  receipt?: string;
  razorpayKeyId?: string; // Razorpay public key for payment initialization
  paymentMethod?: string; // Payment method type (e.g., 'Cash on Delivery')
}

export interface PaymentIntent {
  _id?: string;
  provider: string;
  providerOrderId?: string;
  providerPaymentId?: string;
  providerSignature?: string;
  orderId: string;
  amount: number;
  currency: string;
  status: PaymentIntentStatus;
  meta?: PaymentIntentMeta;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreatePaymentIntentRequest {
  orderId: string;
  amount: number; // Amount in paise (₹1 = 100 paise) as per Razorpay requirements
}

export interface VerifyPaymentRequest {
  orderId?: string; // Order ID for verification
  paymentIntentId?: string; // Payment intent ID for verification
  providerOrderId: string; // razorpay_order_id
  providerPaymentId: string; // razorpay_payment_id
  providerSignature: string; // razorpay_signature
}

export interface RefundPaymentRequest {
  paymentIntentId: string;
  amount?: number;
  reason?: string;
}

export interface PaymentStatusResponse {
  orderId: string;
  status: PaymentIntentStatus;
  amount: number;
  currency: string;
  paymentIntent?: PaymentIntent;
}
