import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Coupon, CouponCreateDto, CouponUpdateDto, ApplyCouponDto, ApplyCouponResponse } from '../models/coupon.model';

@Injectable({
  providedIn: 'root'
})
export class CouponService {
  private apiUrl = `${environment.apiUrl}coupons`;

  constructor(private http: HttpClient) {}

  // Create a new coupon
  createCoupon(coupon: CouponCreateDto): Observable<Coupon> {
    return this.http.post<Coupon>(this.apiUrl, coupon);
  }

  // Get all coupons
  getAllCoupons(): Observable<Coupon[]> {
    return this.http.get<Coupon[]>(this.apiUrl);
  }

  // Get a coupon by code
  getCouponByCode(code: string): Observable<Coupon> {
    return this.http.get<Coupon>(`${this.apiUrl}/${code}`);
  }

  // Update a coupon by code
  updateCoupon(code: string, coupon: CouponUpdateDto): Observable<Coupon> {
    return this.http.put<Coupon>(`${this.apiUrl}/${code}`, coupon);
  }

  // Delete a coupon by code
  deleteCoupon(code: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${code}`);
  }

  // Apply a coupon
  applyCoupon(applyCouponDto: ApplyCouponDto): Observable<ApplyCouponResponse> {
    return this.http.post<ApplyCouponResponse>(`${this.apiUrl}/apply`, applyCouponDto);
  }
}
