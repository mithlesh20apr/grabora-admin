// ============================================
// PRODUCT FLAGGED COMPONENT
// Admin - Flagged Products for Review
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminProductActions from '../../../../state/admin-product/admin-product.actions';
import * as AdminProductSelectors from '../../../../state/admin-product/admin-product.selectors';
import { AdminProduct } from '../../../../core/models/product-moderation.model';

@Component({
  selector: 'app-product-flagged',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-flagged.component.html'
})
export class ProductFlaggedComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  flaggedProducts: AdminProduct[] = [];
  loading = false;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(AdminProductSelectors.selectFlaggedProducts)
      .pipe(takeUntil(this.destroy$))
      .subscribe(products => this.flaggedProducts = products);

    this.store.select(AdminProductSelectors.selectAdminProductLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(AdminProductActions.loadAdminProducts({ filters: { isFlagged: true } }));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getPolicyViolations(): number {
    return this.flaggedProducts.filter(p => p.flagType === 'policy_violation').length;
  }

  getCustomerReports(): number {
    return this.flaggedProducts.filter(p => p.flagType === 'quality_issue').length;
  }

  getAutoFlagged(): number {
    return this.flaggedProducts.filter(p => p.flagType === 'price_anomaly').length;
  }

  clearFlag(product: AdminProduct) {
    if (confirm(`Clear flag for "${product.name}"?`)) {
      this.store.dispatch(AdminProductActions.approveProduct({ id: product._id, data: { remarks: 'Flag cleared' } }));
    }
  }

  removeProduct(product: AdminProduct) {
    if (confirm(`Remove "${product.name}" from marketplace?`)) {
      this.store.dispatch(AdminProductActions.rejectProduct({ id: product._id, data: { reason: 'Removed due to flag' } }));
    }
  }
}
