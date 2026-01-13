import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Coupon, CouponUpdateDto } from '../../../../../core/models/coupon.model';
import * as CouponActions from '../../../../../state/coupon/coupon.actions';
import * as CouponSelectors from '../../../../../state/coupon/coupon.selectors';

@Component({
  selector: 'app-detail-coupon',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './detail.component.html'
})
export class DetailComponentCoupon implements OnInit {
  coupon$: Observable<Coupon | null>;
  loading$: Observable<boolean>;
  couponForm: FormGroup;
  isEditMode = false;
  couponCode: string = '';

  constructor(
    private fb: FormBuilder,
    private store: Store,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.coupon$ = this.store.select(CouponSelectors.selectCurrentCoupon);
    this.loading$ = this.store.select(CouponSelectors.selectCouponLoading);

    this.couponForm = this.fb.group({
      description: [''],
      discountType: ['percent', Validators.required],
      discountValue: [0, [Validators.required, Validators.min(0)]],
      minCartValue: [0, [Validators.min(0)]],
      maxDiscountValue: [null, [Validators.min(0)]],
      usageLimit: [null, [Validators.min(1)]],
      usagePerUser: [null, [Validators.min(1)]],
      validFrom: [''],
      validTo: [''],
      combinable: [false],
      status: ['active', Validators.required]
    });

    this.couponForm.disable();
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.couponCode = params['code'];
      this.store.dispatch(CouponActions.loadCouponByCode({ code: this.couponCode }));
    });

    this.coupon$.subscribe((coupon) => {
      if (coupon) {
        this.couponForm.patchValue({
          description: coupon.description || '',
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          minCartValue: coupon.minCartValue,
          maxDiscountValue: coupon.maxDiscountValue,
          usageLimit: coupon.usageLimit,
          usagePerUser: coupon.usagePerUser,
          validFrom: coupon.validFrom ? this.formatDateTimeLocal(new Date(coupon.validFrom)) : '',
          validTo: coupon.validTo ? this.formatDateTimeLocal(new Date(coupon.validTo)) : '',
          combinable: coupon.combinable,
          status: coupon.status
        });
      }
    });
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    if (this.isEditMode) {
      this.couponForm.enable();
    } else {
      this.couponForm.disable();
      this.coupon$.subscribe((coupon) => {
        if (coupon) {
          this.couponForm.patchValue({
            description: coupon.description || '',
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            minCartValue: coupon.minCartValue,
            maxDiscountValue: coupon.maxDiscountValue,
            usageLimit: coupon.usageLimit,
            usagePerUser: coupon.usagePerUser,
            validFrom: coupon.validFrom ? this.formatDateTimeLocal(new Date(coupon.validFrom)) : '',
            validTo: coupon.validTo ? this.formatDateTimeLocal(new Date(coupon.validTo)) : '',
            combinable: coupon.combinable,
            status: coupon.status
          });
        }
      });
    }
  }

  onUpdate(): void {
    if (this.couponForm.valid) {
      const formValue = this.couponForm.value;
      
      const coupon: CouponUpdateDto = {
        description: formValue.description || undefined,
        discountType: formValue.discountType,
        discountValue: formValue.discountValue,
        minCartValue: formValue.minCartValue || 0,
        maxDiscountValue: formValue.maxDiscountValue || undefined,
        usageLimit: formValue.usageLimit || undefined,
        usagePerUser: formValue.usagePerUser || undefined,
        validFrom: formValue.validFrom ? new Date(formValue.validFrom) : undefined,
        validTo: formValue.validTo ? new Date(formValue.validTo) : undefined,
        combinable: formValue.combinable,
        status: formValue.status
      };

      this.store.dispatch(
        CouponActions.updateCoupon({ code: this.couponCode, coupon })
      );
      this.isEditMode = false;
      this.couponForm.disable();
    }
  }

  toggleStatus(currentStatus: string): void {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    this.store.dispatch(
      CouponActions.updateCoupon({
        code: this.couponCode,
        coupon: { status: newStatus }
      })
    );
  }

  deleteCoupon(): void {
    if (confirm(`Are you sure you want to delete coupon "${this.couponCode}"?`)) {
      this.store.dispatch(CouponActions.deleteCoupon({ code: this.couponCode }));
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard/coupons']);
  }

  getStatusClass(status: string): string {
    return status === 'active'
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }

  getDiscountTypeClass(type: string): string {
    return type === 'percent'
      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
  }

  formatDiscountValue(coupon: Coupon): string {
    return coupon.discountType === 'percent'
      ? `${coupon.discountValue}%`
      : `$${coupon.discountValue}`;
  }

  formatDate(date: Date | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  }

  formatDateTimeLocal(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  isExpired(coupon: Coupon): boolean {
    if (!coupon.validTo) return false;
    return new Date(coupon.validTo) < new Date();
  }

  isUsageLimitReached(coupon: Coupon): boolean {
    if (!coupon.usageLimit) return false;
    return coupon.usageCount >= coupon.usageLimit;
  }

  get description() { return this.couponForm.get('description'); }
  get discountType() { return this.couponForm.get('discountType'); }
  get discountValue() { return this.couponForm.get('discountValue'); }
  get minCartValue() { return this.couponForm.get('minCartValue'); }
  get maxDiscountValue() { return this.couponForm.get('maxDiscountValue'); }
  get usageLimit() { return this.couponForm.get('usageLimit'); }
  get usagePerUser() { return this.couponForm.get('usagePerUser'); }
  get status() { return this.couponForm.get('status'); }
}
