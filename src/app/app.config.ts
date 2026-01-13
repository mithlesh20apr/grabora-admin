import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {provideStore} from '@ngrx/store';
import {provideEffects} from '@ngrx/effects';
import {authReducer} from './state/auth/auth.reducer';
import {AuthEffects} from './state/auth/auth.effects';
import {categoriesReducer} from './state/category/categories.reducer';
import {CategoriesEffects} from './state/category/categories.effects';
import { ProductsEffects } from './state/products/products.effects';
import { productsReducer } from './state/products/products.reducer';
import { InventoryEffects } from './state/inventory/inventory.effects';
import { inventoryReducer } from './state/inventory/inventory.reducer';
import { ReservationEffects } from './state/reservation/reservation.effects';
import { reservationReducer } from './state/reservation/reservation.reducer';
import { OrderEffects } from './state/order/order.effects';
import { orderReducer } from './state/order/order.reducer';
import { CouponEffects } from './state/coupon/coupon.effects';
import { couponReducer } from './state/coupon/coupon.reducer';
import { UserEffects } from './state/user/user.effects';
import { userReducer } from './state/user/user.reducer';
import { PaymentIntentEffects } from './state/payment-intent/payment-intent.effects';
import { paymentIntentReducer } from './state/payment-intent/payment-intent.reducer';
import { SupportEffects } from './state/support/support.effects';
import { supportReducer } from './state/support/support.reducer';
// Admin State Modules
import { adminOrderReducer } from './state/admin-order/admin-order.reducer';
import { AdminOrderEffects } from './state/admin-order/admin-order.effects';
import { adminProductReducer } from './state/admin-product/admin-product.reducer';
import { AdminProductEffects } from './state/admin-product/admin-product.effects';
import { adminSupportReducer } from './state/admin-support/admin-support.reducer';
import { AdminSupportEffects } from './state/admin-support/admin-support.effects';
import { financeReducer } from './state/finance/finance.reducer';
import { FinanceEffects } from './state/finance/finance.effects';
import { growthReducer } from './state/growth/growth.reducer';
import { GrowthEffects } from './state/growth/growth.effects';
import { performanceReducer } from './state/performance/performance.reducer';
import { PerformanceEffects } from './state/performance/performance.effects';
import { sellerReducer } from './state/seller/seller.reducer';
import { SellerEffects } from './state/seller/seller.effects';
import {authInterceptor} from './core/interceptors/auth.interceptor';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideToastr } from 'ngx-toastr';
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideStore({ 
      auth: authReducer,
      categories: categoriesReducer,
      products: productsReducer,
      inventory: inventoryReducer,
      reservations: reservationReducer,
      orders: orderReducer,
      coupon: couponReducer,
      user: userReducer,
      paymentIntent: paymentIntentReducer,
      support: supportReducer,
      // Admin State Slices
      adminOrder: adminOrderReducer,
      adminProduct: adminProductReducer,
      adminSupport: adminSupportReducer,
      finance: financeReducer,
      growth: growthReducer,
      performance: performanceReducer,
      seller: sellerReducer
    }),
    provideEffects([
      AuthEffects, 
      CategoriesEffects, 
      ProductsEffects, 
      InventoryEffects, 
      ReservationEffects, 
      OrderEffects, 
      CouponEffects, 
      UserEffects, 
      PaymentIntentEffects, 
      SupportEffects,
      // Admin Effects
      AdminOrderEffects,
      AdminProductEffects,
      AdminSupportEffects,
      FinanceEffects,
      GrowthEffects,
      PerformanceEffects,
      SellerEffects
    ]),
    provideAnimations(),
    provideToastr()
  ]
};
