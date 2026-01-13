import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { CouponService } from '../../core/services/coupon.service';
import * as CouponActions from './coupon.actions';

@Injectable()
export class CouponEffects {
  private actions$ = inject(Actions);
  private couponService = inject(CouponService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  // Load all coupons
  loadCoupons$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CouponActions.loadCoupons),
      switchMap(() =>
        this.couponService.getAllCoupons().pipe(
          map((response: any) => {
            // Handle different response formats
            const coupons = Array.isArray(response) ? response : (response?.data || []);
            return CouponActions.loadCouponsSuccess({ coupons });
          }),
          catchError((error) => of(CouponActions.loadCouponsFailure({ error })))
        )
      )
    )
  );

  // Load coupon by code
  loadCouponByCode$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CouponActions.loadCouponByCode),
      switchMap(({ code }) =>
        this.couponService.getCouponByCode(code).pipe(
          map((response: any) => {
            // Handle both direct coupon and wrapped response
            const coupon = response?.data || response;
            return CouponActions.loadCouponByCodeSuccess({ coupon });
          }),
          catchError((error) => of(CouponActions.loadCouponByCodeFailure({ error })))
        )
      )
    )
  );

  // Create coupon
  createCoupon$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CouponActions.createCoupon),
      switchMap(({ coupon }) =>
        this.couponService.createCoupon(coupon).pipe(
          map((response: any) => {
            // Handle both direct coupon and wrapped response
            const coupon = response?.data || response;
            return CouponActions.createCouponSuccess({ coupon });
          }),
          catchError((error) => of(CouponActions.createCouponFailure({ error })))
        )
      )
    )
  );

  // Update coupon
  updateCoupon$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CouponActions.updateCoupon),
      switchMap(({ code, coupon }) =>
        this.couponService.updateCoupon(code, coupon).pipe(
          map((response: any) => {
            // Handle both direct coupon and wrapped response
            const coupon = response?.data || response;
            return CouponActions.updateCouponSuccess({ coupon });
          }),
          catchError((error) => of(CouponActions.updateCouponFailure({ error })))
        )
      )
    )
  );

  // Delete coupon
  deleteCoupon$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CouponActions.deleteCoupon),
      switchMap(({ code }) =>
        this.couponService.deleteCoupon(code).pipe(
          map(() => CouponActions.deleteCouponSuccess({ code })),
          catchError((error) => of(CouponActions.deleteCouponFailure({ error })))
        )
      )
    )
  );

  // Apply coupon
  applyCoupon$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CouponActions.applyCoupon),
      switchMap(({ applyCouponDto }) =>
        this.couponService.applyCoupon(applyCouponDto).pipe(
          map((response) => CouponActions.applyCouponSuccess({ response })),
          catchError((error) => of(CouponActions.applyCouponFailure({ error })))
        )
      )
    )
  );

  // Success notifications
  createCouponSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CouponActions.createCouponSuccess),
        tap(() => {
          this.toastr.success('Coupon created successfully');
          this.router.navigate(['/dashboard/coupons']);
        })
      ),
    { dispatch: false }
  );

  updateCouponSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CouponActions.updateCouponSuccess),
        tap(() => this.toastr.success('Coupon updated successfully'))
      ),
    { dispatch: false }
  );

  deleteCouponSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CouponActions.deleteCouponSuccess),
        tap(() => {
          this.toastr.success('Coupon deleted successfully');
          this.router.navigate(['/dashboard/coupons']);
        })
      ),
    { dispatch: false }
  );

  applyCouponSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CouponActions.applyCouponSuccess),
        tap(({ response }) => {
          if (response.valid) {
            this.toastr.success(`Coupon applied! Discount: ${response.discountAmount}`);
          } else {
            this.toastr.warning(response.message || 'Coupon could not be applied');
          }
        })
      ),
    { dispatch: false }
  );

  // Error handling
  handleError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          CouponActions.loadCouponsFailure,
          CouponActions.loadCouponByCodeFailure,
          CouponActions.createCouponFailure,
          CouponActions.updateCouponFailure,
          CouponActions.deleteCouponFailure,
          CouponActions.applyCouponFailure
        ),
        tap(({ error }) => {
          const message = error?.error?.message || error?.message || 'An error occurred';
          this.toastr.error(message);
        })
      ),
    { dispatch: false }
  );
}
