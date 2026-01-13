// ============================================
// PRODUCT MODERATION DETAIL COMPONENT
// Admin - Product Detail Review
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminProductActions from '../../../../state/admin-product/admin-product.actions';
import * as AdminProductSelectors from '../../../../state/admin-product/admin-product.selectors';
import { AdminProduct } from '../../../../core/models/product-moderation.model';

@Component({
  selector: 'app-product-moderation-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-moderation-detail.component.html'
})
export class ProductModerationDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  product: AdminProduct | null = null;
  loading = false;
  reviewNotes = '';

  constructor(
    private store: Store,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    const productId = this.route.snapshot.params['id'];

    this.store.select(AdminProductSelectors.selectCurrentProduct)
      .pipe(takeUntil(this.destroy$))
      .subscribe(product => this.product = product);

    this.store.select(AdminProductSelectors.selectAdminProductLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    if (productId) {
      this.store.dispatch(AdminProductActions.loadAdminProductById({ id: productId }));
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      pending: 'text-yellow-600 dark:text-yellow-400',
      approved: 'text-green-600 dark:text-green-400',
      rejected: 'text-red-600 dark:text-red-400',
      flagged: 'text-orange-600 dark:text-orange-400'
    };
    return classes[status] || classes['pending'];
  }

  approveProduct() {
    if (this.product && confirm(`Approve "${this.product.name}"?`)) {
      this.store.dispatch(AdminProductActions.approveProduct({ id: this.product._id, data: { remarks: this.reviewNotes } }));
      this.router.navigate(['/dashboard/admin/products/pending']);
    }
  }

  requestChanges() {
    if (this.product) {
      const feedback = prompt('What changes are required?');
      if (feedback) {
        this.store.dispatch(AdminProductActions.flagProduct({ id: this.product._id, data: { reason: feedback, flagType: 'quality_issue' } }));
      }
    }
  }

  rejectProduct() {
    if (this.product) {
      const reason = prompt('Enter rejection reason:');
      if (reason) {
        this.store.dispatch(AdminProductActions.rejectProduct({
          id: this.product._id,
          data: { reason }
        }));
        this.router.navigate(['/dashboard/admin/products/pending']);
      }
    }
  }
}
