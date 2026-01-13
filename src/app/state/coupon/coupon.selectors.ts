import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CouponState, adapter } from './coupon.reducer';
import { CouponStatus } from '../../core/models/coupon.model';

export const selectCouponState = createFeatureSelector<CouponState>('coupon');

// Get the selectors from the adapter
const { selectIds, selectEntities, selectAll, selectTotal } = adapter.getSelectors();

// Basic selectors
export const selectAllCoupons = createSelector(selectCouponState, selectAll);
export const selectCouponEntities = createSelector(selectCouponState, selectEntities);
export const selectCouponIds = createSelector(selectCouponState, selectIds);
export const selectCouponTotal = createSelector(selectCouponState, selectTotal);

export const selectCurrentCoupon = createSelector(
  selectCouponState,
  (state: CouponState) => state.currentCoupon
);

export const selectApplyCouponResponse = createSelector(
  selectCouponState,
  (state: CouponState) => state.applyCouponResponse
);

export const selectCouponLoading = createSelector(
  selectCouponState,
  (state: CouponState) => state.loading
);

export const selectCouponSuccess = createSelector(
  selectCouponState,
  (state: CouponState) => state.success
);

export const selectCouponError = createSelector(
  selectCouponState,
  (state: CouponState) => state.error
);

// Filter selectors
export const selectCouponByCode = (code: string) =>
  createSelector(selectCouponEntities, (entities) => entities[code]);

export const selectCouponsByStatus = (status: CouponStatus) =>
  createSelector(selectAllCoupons, (coupons) =>
    coupons.filter((coupon) => coupon.status === status)
  );

export const selectActiveCoupons = createSelector(selectAllCoupons, (coupons) =>
  coupons.filter((coupon) => coupon.status === 'active')
);

export const selectInactiveCoupons = createSelector(selectAllCoupons, (coupons) =>
  coupons.filter((coupon) => coupon.status === 'inactive')
);

// Business logic selectors
export const selectValidCoupons = createSelector(selectActiveCoupons, (coupons) => {
  const now = new Date();
  return coupons.filter((coupon) => {
    const validFrom = coupon.validFrom ? new Date(coupon.validFrom) : null;
    const validTo = coupon.validTo ? new Date(coupon.validTo) : null;
    
    if (validFrom && now < validFrom) return false;
    if (validTo && now > validTo) return false;
    
    return true;
  });
});

export const selectExpiredCoupons = createSelector(selectAllCoupons, (coupons) => {
  const now = new Date();
  return coupons.filter((coupon) => {
    const validTo = coupon.validTo ? new Date(coupon.validTo) : null;
    return validTo && now > validTo;
  });
});

export const selectCouponsByDiscountType = (discountType: 'percent' | 'fixed') =>
  createSelector(selectAllCoupons, (coupons) =>
    coupons.filter((coupon) => coupon.discountType === discountType)
  );

export const selectUsageLimitReachedCoupons = createSelector(selectAllCoupons, (coupons) =>
  coupons.filter((coupon) => 
    coupon.usageLimit !== undefined && coupon.usageCount >= coupon.usageLimit
  )
);
