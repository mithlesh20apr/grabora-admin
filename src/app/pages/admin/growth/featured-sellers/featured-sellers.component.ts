// ============================================
// FEATURED SELLERS COMPONENT
// Admin - Manage Featured Seller Promotions
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as GrowthActions from '../../../../state/growth/growth.actions';
import * as GrowthSelectors from '../../../../state/growth/growth.selectors';
import { FeaturedSeller } from '../../../../core/models/growth.model';

@Component({
  selector: 'app-featured-sellers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './featured-sellers.component.html'
})
export class FeaturedSellersComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  featuredSellers: FeaturedSeller[] = [];
  loading = false;
  showAddModal = false;

  newFeatured = {
    sellerId: '',
    placement: 'homepage_banner',
    startDate: '',
    endDate: '',
    priority: 1
  };

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(GrowthSelectors.selectFeaturedSellers)
      .pipe(takeUntil(this.destroy$))
      .subscribe(sellers => this.featuredSellers = sellers ?? []);

    this.store.select(GrowthSelectors.selectGrowthLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading ?? false);

    this.store.dispatch(GrowthActions.loadFeaturedSellers({}));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getByPlacement(placement: string): FeaturedSeller[] {
    return this.featuredSellers.filter(s => (s as any).placement === placement);
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      expired: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    };
    return classes[status] || classes['active'];
  }

  addFeaturedSeller() {
    this.store.dispatch(GrowthActions.featureSeller({ 
      sellerId: this.newFeatured.sellerId,
      data: this.newFeatured as any 
    }));
    this.showAddModal = false;
    this.newFeatured = {
      sellerId: '',
      placement: 'homepage_banner',
      startDate: '',
      endDate: '',
      priority: 1
    };
  }

  removeFeatured(seller: FeaturedSeller) {
    if (confirm(`Remove ${seller.storeName} from featured?`)) {
      this.store.dispatch(GrowthActions.removeFeaturedSeller({ id: seller._id }));
    }
  }
}
