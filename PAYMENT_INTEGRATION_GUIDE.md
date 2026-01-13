# Payment Integration Guide

## Backend Payment Flow (Current Implementation)

Your backend creates PaymentIntents **during order creation**, not through a separate endpoint.

### Backend Order Creation Request Format

```typescript
POST /api/orders

{
  orderId: "ORDER123",
  items: [
    {
      productId: "prod123",
      qty: 2
    }
  ],
  discount: 0,
  shippingCharges: 50,
  address: { /* address object */ },
  paymentProvider: "razorpay"  // or { provider: "razorpay" }
}
```

### Backend Response (with Razorpay)

```typescript
{
  statusCode: 201,
  success: true,
  message: "Order created successfully",
  data: {
    order: { /* order details */ },
    razorpay: {
      orderId: "order_xyz123",      // Razorpay order ID
      amount: 50000,                 // Amount in paise
      currency: "INR",
      key: "rzp_test_xxxxx"         // Razorpay key for frontend
    }
  }
}
```

## Frontend Integration Options

### Option 1: Use Order Service (Recommended for your backend)

Create orders with payment provider, backend handles Razorpay:

```typescript
// In order.service.ts
createOrder(orderData: any): Observable<any> {
  return this.http.post('/api/orders', {
    ...orderData,
    paymentProvider: 'razorpay'  // Backend creates PaymentIntent
  });
}

// In checkout component
this.orderService.createOrder(orderData).subscribe(response => {
  if (response.data.razorpay) {
    // Initialize Razorpay with returned data
    this.initializeRazorpay(response.data.razorpay);
  }
});
```

### Option 2: Separate Payment Intent Endpoint (Current Frontend)

If you add a separate `/api/payment-intents` endpoint to your backend:

```typescript
// Backend would need new endpoint
POST /api/payment-intents
{
  orderId: "ORDER123",
  amount: 50000  // in paise
}

// Response
{
  _id: "payment_intent_123",
  provider: "razorpay",
  providerOrderId: "order_xyz123",
  orderId: "ORDER123",
  amount: 50000,
  currency: "INR",
  status: "created"
}
```

## Current Frontend Setup

The current frontend implementation assumes **Option 2** (separate payment-intents endpoint), but your backend uses **Option 1** (payment during order creation).

## Recommended Changes

### To Match Your Backend:

1. **Remove separate payment-intents** state management
2. **Integrate Razorpay in order creation flow**
3. **Handle payment verification** after Razorpay response

### Example Integration:

```typescript
// In order creation component
createOrderWithPayment() {
  const orderData = {
    orderId: this.generateOrderId(),
    items: this.cartItems,
    discount: this.discount,
    shippingCharges: this.shippingCharges,
    address: this.address,
    paymentProvider: 'razorpay'
  };

  this.store.dispatch(OrderActions.createOrder({ data: orderData }));
  
  // Subscribe to order creation success
  this.store.select(selectLatestOrder).subscribe(order => {
    if (order?.razorpay) {
      // Backend returned Razorpay order details
      this.initiateRazorpayPayment(order.razorpay);
    }
  });
}

async initiateRazorpayPayment(razorpayData: any) {
  const options = {
    key: razorpayData.key,
    amount: razorpayData.amount,
    currency: razorpayData.currency,
    order_id: razorpayData.orderId,
    name: 'Your Store Name',
    description: 'Order Payment',
    handler: (response) => {
      // Verify payment on backend
      this.verifyPayment(response);
    }
  };
  
  const razorpay = new (window as any).Razorpay(options);
  razorpay.open();
}

verifyPayment(response: any) {
  // Call backend to verify payment
  this.http.post('/api/orders/verify-payment', {
    razorpay_order_id: response.razorpay_order_id,
    razorpay_payment_id: response.razorpay_payment_id,
    razorpay_signature: response.razorpay_signature
  }).subscribe(result => {
    if (result.success) {
      this.router.navigate(['/order/success']);
    }
  });
}
```

## Backend Changes Needed (If using Option 2)

If you want to keep the separate payment-intents system:

1. Create `/api/payment-intents` endpoint
2. Separate payment intent creation from order creation
3. Link payment intent to order after verification

```javascript
// backend: payment-intent.controller.js
const createPaymentIntent = asyncHandler(async (req, res) => {
    const { orderId, amount } = req.body;
    
    const options = {
        amount: amount, // already in paise from frontend
        currency: "INR",
        receipt: `order_rcpt_${orderId}`,
    };

    const razorpayOrder = await razorpay.orders.create(options);

    const paymentIntent = await PaymentIntent.create({
        provider: "razorpay",
        providerOrderId: razorpayOrder.id,
        orderId,
        amount: amount / 100, // convert back to rupees for storage
        currency: "INR",
        status: razorpayOrder.status,
        meta: razorpayOrder
    });
    
    return res.status(201).json(
        new ApiResponse(201, true, "Payment intent created", paymentIntent)
    );
});
```

## Summary

**Current Mismatch:**
- Backend: PaymentIntent created during order creation
- Frontend: Expects separate payment-intents endpoint

**Choose One Approach:**
1. **Modify Frontend** → Use order creation for payments (simpler, matches backend)
2. **Modify Backend** → Add separate payment-intents endpoint (more flexible, matches frontend)

The current frontend code will NOT work with your backend without either backend or frontend changes.
