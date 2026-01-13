// ============================================
// PERFORMANCE DETAIL COMPONENT
// Admin - Seller Performance Detail
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as PerformanceActions from '../../../../state/performance/performance.actions';
import * as PerformanceSelectors from '../../../../state/performance/performance.selectors';
import { SellerPerformanceSummary } from '../../../../core/models/performance.model';

@Component({
  selector: 'app-performance-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './performance-detail.component.html'
})
export class PerformanceDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  performance: any = null;
  loading = false;

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const sellerId = this.route.snapshot.params['id'];

    this.store.select(PerformanceSelectors.selectSelectedPerformanceDetail)
      .pipe(takeUntil(this.destroy$))
      .subscribe(performance => this.performance = performance ?? null);

    this.store.select(PerformanceSelectors.selectPerformanceLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading ?? false);

    if (sellerId) {
      this.store.dispatch(PerformanceActions.loadSellerPerformanceById({ sellerId }));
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

  getBadgeClass(badge: string): string {
    const classes: Record<string, string> = {
      'Gold': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'Silver': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      'Bronze': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      'Platinum': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
    };
    return classes[badge] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }

  assignBadge() {
    if (this.performance) {
      const badge = prompt('Enter badge to assign (Platinum, Gold, Silver, Bronze):');
      if (badge) {
        // TODO: Implement assignBadge action when available
        console.log('Assigning badge:', badge, 'to seller:', this.performance.sellerId);
      }
    }
  }

  sendWarning() {
    if (this.performance) {
      const message = prompt('Enter warning message:');
      if (message) {
        // TODO: Implement sendWarning action when available
        console.log('Sending warning to seller:', this.performance.sellerId, 'message:', message);
      }
    }
  }

  exportReport() {
    if (this.performance) {
      // TODO: Implement exportSellerReport action when available
      console.log('Exporting report for seller:', this.performance.sellerId);
    }
  }
}
