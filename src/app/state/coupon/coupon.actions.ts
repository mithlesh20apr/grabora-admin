import { createAction, props } from '@ngrx/store';
import { Coupon, CouponCreateDto, CouponUpdateDto, ApplyCouponDto, ApplyCouponResponse } from '../../core/models/coupon.model';

// Load all coupons
export const loadCoupons = createAction('[Coupon] Load Coupons');
export const loadCouponsSuccess = createAction(
  '[Coupon] Load Coupons Success',
  props<{ coupons: Coupon[] }>()
);
export const loadCouponsFailure = createAction(
  '[Coupon] Load Coupons Failure',
  props<{ error: any }>()
);

// Load coupon by code
export const loadCouponByCode = createAction(
  '[Coupon] Load Coupon By Code',
  props<{ code: string }>()
);
export const loadCouponByCodeSuccess = createAction(
  '[Coupon] Load Coupon By Code Success',
  props<{ coupon: Coupon }>()
);
export const loadCouponByCodeFailure = createAction(
  '[Coupon] Load Coupon By Code Failure',
  props<{ error: any }>()
);

// Create coupon
export const createCoupon = createAction(
  '[Coupon] Create Coupon',
  props<{ coupon: CouponCreateDto }>()
);
export const createCouponSuccess = createAction(
  '[Coupon] Create Coupon Success',
  props<{ coupon: Coupon }>()
);
export const createCouponFailure = createAction(
  '[Coupon] Create Coupon Failure',
  props<{ error: any }>()
);

// Update coupon
export const updateCoupon = createAction(
  '[Coupon] Update Coupon',
  props<{ code: string; coupon: CouponUpdateDto }>()
);
export const updateCouponSuccess = createAction(
  '[Coupon] Update Coupon Success',
  props<{ coupon: Coupon }>()
);
export const updateCouponFailure = createAction(
  '[Coupon] Update Coupon Failure',
  props<{ error: any }>()
);

// Delete coupon
export const deleteCoupon = createAction(
  '[Coupon] Delete Coupon',
  props<{ code: string }>()
);
export const deleteCouponSuccess = createAction(
  '[Coupon] Delete Coupon Success',
  props<{ code: string }>()
);
export const deleteCouponFailure = createAction(
  '[Coupon] Delete Coupon Failure',
  props<{ error: any }>()
);

// Apply coupon
export const applyCoupon = createAction(
  '[Coupon] Apply Coupon',
  props<{ applyCouponDto: ApplyCouponDto }>()
);
export const applyCouponSuccess = createAction(
  '[Coupon] Apply Coupon Success',
  props<{ response: ApplyCouponResponse }>()
);
export const applyCouponFailure = createAction(
  '[Coupon] Apply Coupon Failure',
  props<{ error: any }>()
);

// Clear current coupon
export const clearCurrentCoupon = createAction('[Coupon] Clear Current Coupon');

// Clear apply coupon response
export const clearApplyCouponResponse = createAction('[Coupon] Clear Apply Coupon Response');
