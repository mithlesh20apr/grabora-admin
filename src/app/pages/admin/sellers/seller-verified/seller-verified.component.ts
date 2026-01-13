// ============================================
// SELLER VERIFIED COMPONENT
// Admin - Verified Sellers List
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
  selector: 'app-seller-verified',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './seller-verified.component.html'
})
export class SellerVerifiedComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  verifiedSellers: Seller[] = [];
  loading = false;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(SellerSelectors.selectApprovedSellers)
      .pipe(takeUntil(this.destroy$))
      .subscribe(sellers => this.verifiedSellers = sellers);

    this.store.select(SellerSelectors.selectSellerLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(SellerActions.loadSellers({ filters: { status: 'active', isApproved: true } }));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
