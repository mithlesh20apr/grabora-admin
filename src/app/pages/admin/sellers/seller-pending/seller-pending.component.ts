// ============================================
// SELLER PENDING COMPONENT
// Admin - Pending Seller Approvals
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as SellerActions from '../../../../state/seller/seller.actions';
import * as SellerSelectors from '../../../../state/seller/seller.selectors';
import { Seller } from '../../../../core/models/seller.model';

@Component({
  selector: 'app-seller-pending',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './seller-pending.component.html'
})
export class SellerPendingComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  pendingSellers: Seller[] = [];
  loading = false;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(SellerSelectors.selectPendingApprovalSellers)
      .pipe(takeUntil(this.destroy$))
      .subscribe(sellers => this.pendingSellers = sellers);

    this.store.select(SellerSelectors.selectSellerLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    // Load pending sellers
    this.store.dispatch(SellerActions.loadPendingApprovalSellers());
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  approveSeller(seller: Seller) {
    if (confirm(`Approve ${seller.storeName}?`)) {
      this.store.dispatch(SellerActions.approveSeller({ id: seller._id, data: {} }));
    }
  }

  rejectSeller(seller: Seller) {
    const reason = prompt('Enter rejection reason:');
    if (reason) {
      this.store.dispatch(SellerActions.rejectSeller({ id: seller._id, data: { reason } }));
    }
  }
}
