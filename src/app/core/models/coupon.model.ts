export type DiscountType = 'percent' | 'fixed';
export type CouponStatus = 'active' | 'inactive';

export interface Coupon {
  _id?: string;
  code: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minCartValue: number;
  maxDiscountValue?: number;
  usageLimit?: number;
  usagePerUser?: number;
  validFrom?: Date;
  validTo?: Date;
  combinable: boolean;
  status: CouponStatus;
  usageCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CouponCreateDto {
  code: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minCartValue?: number;
  maxDiscountValue?: number;
  usageLimit?: number;
  usagePerUser?: number;
  validFrom?: Date;
  validTo?: Date;
  combinable?: boolean;
  status?: CouponStatus;
}

export interface CouponUpdateDto {
  description?: string;
  discountType?: DiscountType;
  discountValue?: number;
  minCartValue?: number;
  maxDiscountValue?: number;
  usageLimit?: number;
  usagePerUser?: number;
  validFrom?: Date;
  validTo?: Date;
  combinable?: boolean;
  status?: CouponStatus;
}

export interface ApplyCouponDto {
  code: string;
  cartValue: number;
}

export interface ApplyCouponResponse {
  valid: boolean;
  discountAmount?: number;
  message?: string;
  finalAmount?: number;
}
