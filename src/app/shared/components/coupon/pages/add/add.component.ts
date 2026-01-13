import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { CouponCreateDto } from '../../../../../core/models/coupon.model';
import * as CouponActions from '../../../../../state/coupon/coupon.actions';

@Component({
  selector: 'app-add-coupon',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add.component.html'
})
export class AddComponentCoupon {
  couponForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private store: Store,
    private router: Router
  ) {
    this.couponForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]+$/)]],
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
  }

  onSubmit(): void {
    if (this.couponForm.valid) {
      const formValue = this.couponForm.value;
      
      const coupon: CouponCreateDto = {
        code: formValue.code.toUpperCase(),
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

      this.store.dispatch(CouponActions.createCoupon({ coupon }));
    }
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/coupons']);
  }

  get code() { return this.couponForm.get('code'); }
  get discountType() { return this.couponForm.get('discountType'); }
  get discountValue() { return this.couponForm.get('discountValue'); }
  get minCartValue() { return this.couponForm.get('minCartValue'); }
  get maxDiscountValue() { return this.couponForm.get('maxDiscountValue'); }
  get usageLimit() { return this.couponForm.get('usageLimit'); }
  get usagePerUser() { return this.couponForm.get('usagePerUser'); }
  get status() { return this.couponForm.get('status'); }
}
