// ============================================
// PERFORMANCE LIST COMPONENT
// Admin - Seller Performance Overview
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as PerformanceActions from '../../../../state/performance/performance.actions';
import * as PerformanceSelectors from '../../../../state/performance/performance.selectors';
import { SellerPerformanceSummary } from '../../../../core/models/performance.model';

@Component({
  selector: 'app-performance-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './performance-list.component.html'
})
export class PerformanceListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  performances: SellerPerformanceSummary[] = [];
  loading = false;
  searchTerm = '';
  ratingFilter = '';
  periodFilter = '30';

  avgRating = 0;
  topPerformers = 0;
  averagePerformers = 0;
  needsImprovement = 0;
  poorPerformers = 0;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(PerformanceSelectors.selectSellersPerformance)
      .pipe(takeUntil(this.destroy$))
      .subscribe(performances => {
        this.performances = performances;
        this.calculateStats();
      });

    this.store.select(PerformanceSelectors.selectPerformanceLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(PerformanceActions.loadSellersPerformance({}));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  calculateStats() {
    if (this.performances.length === 0) return;
    
    this.avgRating = this.performances.reduce((sum, p) => sum + (p.metrics?.rating || 0), 0) / this.performances.length;
    this.topPerformers = this.performances.filter(p => (p.metrics?.rating || 0) >= 4.5).length;
    this.averagePerformers = this.performances.filter(p => (p.metrics?.rating || 0) >= 3.5 && (p.metrics?.rating || 0) < 4.5).length;
    this.needsImprovement = this.performances.filter(p => (p.metrics?.rating || 0) >= 2.5 && (p.metrics?.rating || 0) < 3.5).length;
    this.poorPerformers = this.performances.filter(p => (p.metrics?.rating || 0) < 2.5).length;
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getFulfillmentClass(rate: number): string {
    if (rate >= 95) return 'text-green-600 dark:text-green-400';
    if (rate >= 80) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  }

  getBadgeClass(badge: string | undefined): string {
    if (!badge) return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    const classes: Record<string, string> = {
      'Gold': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'Silver': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      'Bronze': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      'Platinum': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
    };
    return classes[badge] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }

  filterPerformance() {
    this.store.dispatch(PerformanceActions.loadSellersPerformance({
      filters: {
        sortBy: this.ratingFilter || undefined
      }
    }));
  }

  exportReport() {
    // Export functionality - could be implemented with a custom action or service
    console.log('Export report for period:', this.periodFilter);
  }
}
