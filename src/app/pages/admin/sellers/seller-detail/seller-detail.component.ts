// ============================================
// SELLER DETAIL COMPONENT
// Admin - Seller Detail View
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as SellerActions from '../../../../state/seller/seller.actions';
import * as SellerSelectors from '../../../../state/seller/seller.selectors';
import { Seller } from '../../../../core/models/seller.model';

@Component({
  selector: 'app-seller-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './seller-detail.component.html'
})
export class SellerDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  seller: Seller | null = null;
  loading = false;
  sellerId: string = '';

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.sellerId = this.route.snapshot.params['id'];

    this.store.select(SellerSelectors.selectCurrentSeller)
      .pipe(takeUntil(this.destroy$))
      .subscribe(seller => this.seller = seller);

    this.store.select(SellerSelectors.selectSellerLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    if (this.sellerId) {
      this.store.dispatch(SellerActions.loadSellerById({ id: this.sellerId }));
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      suspended: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      blocked: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
    };
    return classes[status] || classes['active'];
  }

  approveSeller() {
    if (this.seller && confirm(`Approve ${this.seller.storeName}?`)) {
      this.store.dispatch(SellerActions.approveSeller({ id: this.sellerId, data: {} }));
    }
  }

  rejectSeller() {
    const reason = prompt('Enter rejection reason:');
    if (reason) {
      this.store.dispatch(SellerActions.rejectSeller({ id: this.sellerId, data: { reason } }));
    }
  }

  suspendSeller() {
    const reason = prompt('Enter suspension reason:');
    if (reason) {
      this.store.dispatch(SellerActions.updateSellerStatus({ id: this.sellerId, data: { status: 'suspended', reason } }));
    }
  }

  reactivateSeller() {
    if (this.seller && confirm(`Reactivate ${this.seller.storeName}?`)) {
      this.store.dispatch(SellerActions.updateSellerStatus({ id: this.sellerId, data: { status: 'active' } }));
    }
  }
}
