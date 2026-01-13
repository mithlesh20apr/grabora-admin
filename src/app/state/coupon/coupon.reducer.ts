import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Coupon, ApplyCouponResponse } from '../../core/models/coupon.model';
import * as CouponActions from './coupon.actions';

export interface CouponState extends EntityState<Coupon> {
  selectedCouponCode: string | null;
  currentCoupon: Coupon | null;
  applyCouponResponse: ApplyCouponResponse | null;
  loading: boolean;
  success: boolean;
  error: any;
}

export const adapter: EntityAdapter<Coupon> = createEntityAdapter<Coupon>({
  selectId: (coupon: Coupon) => coupon.code
});

export const initialState: CouponState = adapter.getInitialState({
  selectedCouponCode: null,
  currentCoupon: null,
  applyCouponResponse: null,
  loading: false,
  success: false,
  error: null
});

export const couponReducer = createReducer(
  initialState,

  // Load all coupons
  on(CouponActions.loadCoupons, (state) => ({
    ...state,
    loading: true,
    success: false,
    error: null
  })),
  on(CouponActions.loadCouponsSuccess, (state, { coupons }) =>
    adapter.setAll(Array.isArray(coupons) ? coupons : [], {
      ...state,
      loading: false,
      success: true,
      error: null
    })
  ),
  on(CouponActions.loadCouponsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Load coupon by code
  on(CouponActions.loadCouponByCode, (state, { code }) => ({
    ...state,
    selectedCouponCode: code,
    loading: true,
    success: false,
    error: null
  })),
  on(CouponActions.loadCouponByCodeSuccess, (state, { coupon }) =>
    adapter.upsertOne(coupon, {
      ...state,
      currentCoupon: coupon,
      loading: false,
      success: true,
      error: null
    })
  ),
  on(CouponActions.loadCouponByCodeFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Create coupon
  on(CouponActions.createCoupon, (state) => ({
    ...state,
    loading: true,
    success: false,
    error: null
  })),
  on(CouponActions.createCouponSuccess, (state, { coupon }) =>
    adapter.addOne(coupon, {
      ...state,
      loading: false,
      success: true,
      error: null
    })
  ),
  on(CouponActions.createCouponFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Update coupon
  on(CouponActions.updateCoupon, (state) => ({
    ...state,
    loading: true,
    success: false,
    error: null
  })),
  on(CouponActions.updateCouponSuccess, (state, { coupon }) =>
    adapter.updateOne(
      { id: coupon.code, changes: coupon },
      {
        ...state,
        currentCoupon: coupon,
        loading: false,
        success: true,
        error: null
      }
    )
  ),
  on(CouponActions.updateCouponFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Delete coupon
  on(CouponActions.deleteCoupon, (state) => ({
    ...state,
    loading: true,
    success: false,
    error: null
  })),
  on(CouponActions.deleteCouponSuccess, (state, { code }) =>
    adapter.removeOne(code, {
      ...state,
      selectedCouponCode: null,
      currentCoupon: null,
      loading: false,
      success: true,
      error: null
    })
  ),
  on(CouponActions.deleteCouponFailure, (state, { error }) => ({
    ...state,
    loading: false,
    success: false,
    error
  })),

  // Apply coupon
  on(CouponActions.applyCoupon, (state) => ({
    ...state,
    applyCouponResponse: null,
    loading: true,
    success: false,
    error: null
  })),
  on(CouponActions.applyCouponSuccess, (state, { response }) => ({
    ...state,
    applyCouponResponse: response,
    loading: false,
    success: true,
    error: null
  })),
  on(CouponActions.applyCouponFailure, (state, { error }) => ({
    ...state,
    applyCouponResponse: null,
    loading: false,
    success: false,
    error
  })),

  // Clear current coupon
  on(CouponActions.clearCurrentCoupon, (state) => ({
    ...state,
    selectedCouponCode: null,
    currentCoupon: null
  })),

  // Clear apply coupon response
  on(CouponActions.clearApplyCouponResponse, (state) => ({
    ...state,
    applyCouponResponse: null
  }))
);
