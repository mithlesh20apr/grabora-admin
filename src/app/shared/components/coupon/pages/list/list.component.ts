import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Coupon } from '../../../../../core/models/coupon.model';
import * as CouponActions from '../../../../../state/coupon/coupon.actions';
import * as CouponSelectors from '../../../../../state/coupon/coupon.selectors';

import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-list-coupon',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './list.component.html'
})
export class ListComponentCoupon implements OnInit {
  coupons$: Observable<Coupon[]>;
  loading$: Observable<boolean>;
  allCoupons: Coupon[] = [];
  filteredCoupons: Coupon[] = [];
  paginatedCoupons: Coupon[] = [];
  
  // Search and filters
  searchQuery: string = '';
  filterStatus: string = 'all';
  filterType: string = 'all';
  
  // Pagination
  currentPage: number = 1;
  pageSize: number = 10;
  totalItems: number = 0;
  Math = Math;

  constructor(
    private store: Store,
    private router: Router
  ) {
    this.coupons$ = this.store.select(CouponSelectors.selectAllCoupons);
    this.loading$ = this.store.select(CouponSelectors.selectCouponLoading);
  }

  ngOnInit(): void {
    this.store.dispatch(CouponActions.loadCoupons());
    this.coupons$.subscribe(coupons => {
      this.allCoupons = coupons || [];
      this.applyFilters();
    });
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.filterStatus = 'all';
    this.filterType = 'all';
    this.currentPage = 1;
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.allCoupons];

    // Search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(coupon =>
        coupon.code.toLowerCase().includes(query) ||
        coupon.description?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (this.filterStatus !== 'all') {
      filtered = filtered.filter(coupon => coupon.status === this.filterStatus);
    }

    // Type filter
    if (this.filterType !== 'all') {
      filtered = filtered.filter(coupon => coupon.discountType === this.filterType);
    }

    this.filteredCoupons = filtered;
    this.totalItems = filtered.length;
    this.paginateCoupons();
  }

  paginateCoupons(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedCoupons = this.filteredCoupons.slice(startIndex, endIndex);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.paginateCoupons();
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.paginateCoupons();
  }

  getPageNumbers(): (number | string)[] {
    const totalPages = Math.ceil(this.totalItems / this.pageSize);
    const pages: (number | string)[] = [];
    
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (this.currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (this.currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', this.currentPage - 1, this.currentPage, this.currentPage + 1, '...', totalPages);
      }
    }
    
    return pages;
  }

  hasActiveFilters(): boolean {
    return this.searchQuery !== '' || this.filterStatus !== 'all' || this.filterType !== 'all';
  }

  viewCoupon(code: string): void {
    this.router.navigate(['/dashboard/coupons/detail', code]);
  }

  deleteCoupon(code: string): void {
    if (confirm(`Are you sure you want to delete coupon "${code}"?`)) {
      this.store.dispatch(CouponActions.deleteCoupon({ code }));
    }
  }

  toggleStatus(coupon: Coupon): void {
    const newStatus = coupon.status === 'active' ? 'inactive' : 'active';
    this.store.dispatch(
      CouponActions.updateCoupon({
        code: coupon.code,
        coupon: { status: newStatus }
      })
    );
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

  isExpired(coupon: Coupon): boolean {
    if (!coupon.validTo) return false;
    return new Date(coupon.validTo) < new Date();
  }

  isUsageLimitReached(coupon: Coupon): boolean {
    if (!coupon.usageLimit) return false;
    return coupon.usageCount >= coupon.usageLimit;
  }

  formatDate(date: Date | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  }
}
