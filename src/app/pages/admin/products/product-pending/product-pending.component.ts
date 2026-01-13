// ============================================
// PRODUCT PENDING COMPONENT
// Admin - Pending Products for Moderation
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminProductActions from '../../../../state/admin-product/admin-product.actions';
import * as AdminProductSelectors from '../../../../state/admin-product/admin-product.selectors';
import { AdminProduct } from '../../../../core/models/product-moderation.model';

@Component({
  selector: 'app-product-pending',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-pending.component.html'
})
export class ProductPendingComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  pendingProducts: AdminProduct[] = [];
  loading = false;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(AdminProductSelectors.selectPendingProducts)
      .pipe(takeUntil(this.destroy$))
      .subscribe(products => this.pendingProducts = products);

    this.store.select(AdminProductSelectors.selectAdminProductLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(AdminProductActions.loadPendingProducts());
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getTodayCount(): number {
    const today = new Date().toDateString();
    return this.pendingProducts.filter(p => new Date(p.createdAt).toDateString() === today).length;
  }

  getPriorityCount(): number {
    return this.pendingProducts.filter(p => p.isFlagged).length;
  }

  approveProduct(product: AdminProduct) {
    if (confirm(`Approve "${product.name}"?`)) {
      this.store.dispatch(AdminProductActions.approveProduct({ id: product._id, data: {} }));
    }
  }

  rejectProduct(product: AdminProduct) {
    const reason = prompt('Enter rejection reason:');
    if (reason) {
      this.store.dispatch(AdminProductActions.rejectProduct({ 
        id: product._id, 
        data: { reason } 
      }));
    }
  }
}
