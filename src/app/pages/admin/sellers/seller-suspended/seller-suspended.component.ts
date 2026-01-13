// ============================================
// SELLER SUSPENDED COMPONENT
// Admin - Suspended Sellers List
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
  selector: 'app-seller-suspended',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './seller-suspended.component.html'
})
export class SellerSuspendedComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  suspendedSellers: Seller[] = [];
  loading = false;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(SellerSelectors.selectSuspendedSellers)
      .pipe(takeUntil(this.destroy$))
      .subscribe(sellers => this.suspendedSellers = sellers);

    this.store.select(SellerSelectors.selectSellerLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(SellerActions.loadSellers({ filters: { status: 'suspended' } }));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  reactivateSeller(seller: Seller) {
    if (confirm(`Reactivate ${seller.storeName}?`)) {
      this.store.dispatch(SellerActions.updateSellerStatus({ id: seller._id, data: { status: 'active' } }));
    }
  }
}
