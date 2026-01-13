// ============================================
// PRODUCT REJECTED COMPONENT
// Admin - Rejected Products History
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
  selector: 'app-product-rejected',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-rejected.component.html'
})
export class ProductRejectedComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  rejectedProducts: AdminProduct[] = [];
  loading = false;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(AdminProductSelectors.selectRejectedProducts)
      .pipe(takeUntil(this.destroy$))
      .subscribe(products => this.rejectedProducts = products);

    this.store.select(AdminProductSelectors.selectAdminProductLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(AdminProductActions.loadAdminProducts({ filters: { status: 'rejected' } }));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  resubmitProduct(product: AdminProduct) {
    if (confirm(`Allow seller to resubmit "${product.name}"?`)) {
      this.store.dispatch(AdminProductActions.approveProduct({ id: product._id, data: { remarks: 'Resubmission allowed' } }));
    }
  }
}
