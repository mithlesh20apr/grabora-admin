# Payment Intent System - Complete Implementation

This document provides a comprehensive overview of the payment intent system with Razorpay integration.

## 📁 Files Created

### Models
- `src/app/core/models/payment-intent.model.ts` - TypeScript interfaces and types

### Services
- `src/app/core/services/payment-intent.service.ts` - HTTP service for API calls and Razorpay integration

### NgRx State Management
- `src/app/state/payment-intent/payment-intent.actions.ts` - All actions
- `src/app/state/payment-intent/payment-intent.reducer.ts` - State reducer with EntityAdapter
- `src/app/state/payment-intent/payment-intent.effects.ts` - Side effects for async operations
- `src/app/state/payment-intent/payment-intent.selectors.ts` - State selectors

### Components
- `src/app/shared/components/payment-intent/pages/list/list.component.ts` - Payment list page
- `src/app/shared/components/payment-intent/pages/list/list.component.html` - Payment list template
- `src/app/shared/components/payment-intent/pages/checkout/checkout.component.ts` - Checkout page
- `src/app/shared/components/payment-intent/pages/checkout/checkout.component.html` - Checkout template

## 🗄️ Backend Schema (MongoDB/Mongoose)

```javascript
const paymentIntentSchema = new mongoose.Schema({
  provider: { type: String, required: true, default: 'razorpay' },
  providerOrderId: { type: String, index: true },
  providerPaymentId: { type: String, index: true },
  providerSignature: { type: String },
  orderId: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { 
    type: String, 
    enum: ['created', 'authorized', 'captured', 'failed', 'refunded'], 
    default: 'created' 
  },
  meta: {
    customerName: String,
    customerEmail: String,
    customerPhone: String,
    description: String,
    notes: Object,
    receipt: String
  }
}, { timestamps: true });

// Indexes
paymentIntentSchema.index({ orderId: 1 });
paymentIntentSchema.index({ providerOrderId: 1 });
paymentIntentSchema.index({ status: 1 });
paymentIntentSchema.index({ createdAt: -1 });
```

## 🛣️ Backend Routes

```javascript
const express = require('express');
const router = express.Router();
const paymentIntentController = require('../controllers/paymentIntent.controller');
const { verifyJWT } = require('../middleware/auth');
const { createPaymentValidator, updatePaymentValidator, validate } = require('../middleware/validators');

// Create Razorpay order
router.post('/', 
  verifyJWT, 
  createPaymentValidator, 
  validate, 
  paymentIntentController.createRazorpayOrder
);

// Get all payment intents (with pagination and filters)
router.get('/', 
  verifyJWT, 
  paymentIntentController.getAllPaymentIntents
);

// Get a payment intent by ID
router.get('/:id', 
  verifyJWT, 
  paymentIntentController.getPaymentIntent
);

// Update a payment intent by ID
router.put('/:id', 
  verifyJWT, 
  updatePaymentValidator, 
  validate, 
  paymentIntentController.updatePaymentIntent
);

// Delete a payment intent by ID
router.delete('/:id', 
  verifyJWT, 
  paymentIntentController.deletePaymentIntent
);

// Verify payment after successful payment
router.post('/verify', 
  verifyJWT, 
  paymentIntentController.verifyPayment
);

// Refund a payment
router.post('/refund', 
  verifyJWT, 
  paymentIntentController.refundPayment
);

// Get payment status by order ID
router.get('/:orderId/status', 
  verifyJWT, 
  paymentIntentController.getPaymentStatus
);

module.exports = router;
```

## 🎮 Backend Controller (Example)

```javascript
const PaymentIntent = require('../models/PaymentIntent');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

exports.createRazorpayOrder = async (req, res) => {
  try {
    const { orderId, amount, currency = 'INR', meta } = req.body;

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: amount, // Amount in paise
      currency: currency,
      receipt: orderId,
      notes: meta?.notes || {}
    });

    // Save payment intent to database
    const paymentIntent = await PaymentIntent.create({
      provider: 'razorpay',
      providerOrderId: razorpayOrder.id,
      orderId: orderId,
      amount: amount,
      currency: currency,
      status: 'created',
      meta: meta
    });

    res.status(201).json(paymentIntent);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create Razorpay order', error: error.message });
  }
};

exports.getAllPaymentIntents = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, orderId } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (orderId) query.orderId = orderId;

    const paymentIntents = await PaymentIntent.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 })
      .exec();

    const count = await PaymentIntent.countDocuments(query);

    res.json({
      paymentIntents,
      total: count,
      page: parseInt(page),
      pages: Math.ceil(count / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch payment intents', error: error.message });
  }
};

exports.getPaymentIntent = async (req, res) => {
  try {
    const paymentIntent = await PaymentIntent.findById(req.params.id);
    
    if (!paymentIntent) {
      return res.status(404).json({ message: 'Payment intent not found' });
    }

    res.json(paymentIntent);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch payment intent', error: error.message });
  }
};

exports.updatePaymentIntent = async (req, res) => {
  try {
    const paymentIntent = await PaymentIntent.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!paymentIntent) {
      return res.status(404).json({ message: 'Payment intent not found' });
    }

    res.json(paymentIntent);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update payment intent', error: error.message });
  }
};

exports.deletePaymentIntent = async (req, res) => {
  try {
    const paymentIntent = await PaymentIntent.findByIdAndDelete(req.params.id);

    if (!paymentIntent) {
      return res.status(404).json({ message: 'Payment intent not found' });
    }

    res.json({ message: 'Payment intent deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete payment intent', error: error.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { providerOrderId, providerPaymentId, providerSignature } = req.body;

    // Verify signature
    const body = providerOrderId + '|' + providerPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isValid = expectedSignature === providerSignature;

    if (!isValid) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid payment signature' 
      });
    }

    // Update payment intent
    const paymentIntent = await PaymentIntent.findOneAndUpdate(
      { providerOrderId: providerOrderId },
      {
        providerPaymentId: providerPaymentId,
        providerSignature: providerSignature,
        status: 'captured'
      },
      { new: true }
    );

    if (!paymentIntent) {
      return res.status(404).json({ 
        success: false, 
        message: 'Payment intent not found' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Payment verified successfully',
      paymentIntent 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Payment verification failed', 
      error: error.message 
    });
  }
};

exports.refundPayment = async (req, res) => {
  try {
    const { paymentIntentId, amount, reason } = req.body;

    const paymentIntent = await PaymentIntent.findById(paymentIntentId);

    if (!paymentIntent || !paymentIntent.providerPaymentId) {
      return res.status(404).json({ 
        success: false, 
        message: 'Payment intent not found or payment not captured' 
      });
    }

    // Create refund in Razorpay
    const refund = await razorpay.payments.refund(paymentIntent.providerPaymentId, {
      amount: amount || paymentIntent.amount,
      notes: { reason: reason || 'Customer requested refund' }
    });

    // Update payment intent status
    paymentIntent.status = 'refunded';
    await paymentIntent.save();

    res.json({ 
      success: true, 
      message: 'Refund processed successfully',
      refund 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Refund failed', 
      error: error.message 
    });
  }
};

exports.getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    const paymentIntent = await PaymentIntent.findOne({ orderId: orderId })
      .sort({ createdAt: -1 });

    if (!paymentIntent) {
      return res.status(404).json({ 
        orderId: orderId,
        status: 'not_found',
        amount: 0,
        currency: 'INR'
      });
    }

    res.json({
      orderId: orderId,
      status: paymentIntent.status,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      paymentIntent: paymentIntent
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get payment status', error: error.message });
  }
};
```

## ✅ Validators (Express Validator)

```javascript
const { body } = require('express-validator');

exports.createPaymentValidator = [
  body('orderId')
    .trim()
    .notEmpty()
    .withMessage('Order ID is required'),
  body('amount')
    .isNumeric()
    .withMessage('Amount must be a number')
    .custom(value => value > 0)
    .withMessage('Amount must be greater than 0'),
  body('currency')
    .optional()
    .isString()
    .isLength({ min: 3, max: 3 })
    .withMessage('Currency must be a 3-letter code'),
  body('meta')
    .optional()
    .isObject()
    .withMessage('Meta must be an object')
];

exports.updatePaymentValidator = [
  body('status')
    .optional()
    .isIn(['created', 'authorized', 'captured', 'failed', 'refunded'])
    .withMessage('Invalid status value'),
  body('providerPaymentId')
    .optional()
    .isString()
    .withMessage('Provider payment ID must be a string'),
  body('providerSignature')
    .optional()
    .isString()
    .withMessage('Provider signature must be a string')
];
```

## 🔧 App Configuration

### 1. Add to `app.config.ts`:

```typescript
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { paymentIntentReducer } from './state/payment-intent/payment-intent.reducer';
import { PaymentIntentEffects } from './state/payment-intent/payment-intent.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    // ... other providers
    provideStore({
      // ... other reducers
      paymentIntent: paymentIntentReducer
    }),
    provideEffects([
      // ... other effects
      PaymentIntentEffects
    ]),
    // ... other providers
  ]
};
```

### 2. Add routes to `app.routes.ts`:

```typescript
import { Routes } from '@angular/router';
import { PaymentIntentListComponent } from './shared/components/payment-intent/pages/list/list.component';
import { PaymentCheckoutComponent } from './shared/components/payment-intent/pages/checkout/checkout.component';

export const routes: Routes = [
  // ... other routes
  {
    path: 'payments',
    component: PaymentIntentListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'payment/checkout',
    component: PaymentCheckoutComponent
  },
  // ... other routes
];
```

### 3. Add Razorpay script to `index.html`:

```html
<head>
  <!-- ... other tags -->
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
</head>
```

## 🔐 Environment Variables (.env)

```env
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_KEY_SECRET
```

## 📦 NPM Packages Required (Backend)

```bash
npm install razorpay
npm install express-validator
```

## 🚀 Usage Examples

### Create a Payment:

```typescript
// Component
createPayment() {
  this.store.dispatch(
    createRazorpayOrder({
      data: {
        orderId: 'ORD-12345',
        amount: 50000, // Amount in paise (₹500)
        currency: 'INR',
        meta: {
          customerEmail: 'customer@example.com',
          customerPhone: '9999999999'
        }
      }
    })
  );
}
```

### Verify Payment:

```typescript
// After successful Razorpay payment
handlePaymentSuccess(response: any) {
  this.store.dispatch(
    verifyPayment({
      data: {
        providerOrderId: response.razorpay_order_id,
        providerPaymentId: response.razorpay_payment_id,
        providerSignature: response.razorpay_signature
      }
    })
  );
}
```

### Refund Payment:

```typescript
refundPayment(paymentIntentId: string) {
  this.store.dispatch(
    refundPayment({
      data: {
        paymentIntentId: paymentIntentId,
        reason: 'Customer requested refund'
      }
    })
  );
}
```

### Check Payment Status:

```typescript
checkStatus(orderId: string) {
  this.store.dispatch(getPaymentStatus({ orderId }));
  
  this.store.select(selectCurrentPaymentStatus)
    .subscribe(status => {
      console.log('Payment Status:', status);
    });
}
```

## 📊 Payment Flow

1. **Create Order**: User initiates checkout → Frontend creates Razorpay order
2. **Open Razorpay**: Razorpay modal opens with payment options
3. **Payment**: User completes payment (UPI/Card/Netbanking)
4. **Callback**: Razorpay sends payment details to frontend
5. **Verify**: Frontend sends payment details to backend for signature verification
6. **Update**: Backend verifies signature and updates payment status to 'captured'
7. **Confirmation**: User sees success message

## 🔍 Status Types

- `created` - Payment intent created, awaiting payment
- `authorized` - Payment authorized but not captured
- `captured` - Payment successfully captured
- `failed` - Payment failed
- `refunded` - Payment refunded

## 🎨 Features Implemented

✅ Complete payment intent CRUD operations  
✅ Razorpay order creation  
✅ Payment verification with signature validation  
✅ Refund processing  
✅ Payment status tracking  
✅ Pagination and filtering  
✅ NgRx state management  
✅ Real-time payment status updates  
✅ Responsive UI with Tailwind CSS  
✅ Error handling and loading states  
✅ Dark mode support  

## 📝 Notes

- Replace `rzp_test_YOUR_KEY_ID` with your actual Razorpay test/live key
- Update Razorpay key in `payment-intent.service.ts` `getRazorpayKey()` method
- Amount is always in paise (1 Rupee = 100 paise)
- All dates are stored in ISO format
- Payment intents are indexed for fast queries

---

**Created**: December 5, 2025  
**Framework**: Angular 17+ with NgRx  
**Payment Gateway**: Razorpay  
**Backend**: Node.js + Express + MongoDB
