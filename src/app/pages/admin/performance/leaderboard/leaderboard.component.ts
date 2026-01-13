// ============================================
// LEADERBOARD COMPONENT
// Admin - Seller Leaderboard
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as PerformanceActions from '../../../../state/performance/performance.actions';
import * as PerformanceSelectors from '../../../../state/performance/performance.selectors';
import { LeaderboardEntry } from '../../../../core/models/performance.model';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './leaderboard.component.html'
})
export class LeaderboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  Math = Math;

  leaderboard: LeaderboardEntry[] = [];
  loading = false;
  periodFilter = 'monthly';
  categoryFilter = 'overall';

  categories = [
    { value: 'overall', label: 'Overall' },
    { value: 'rating', label: 'Top Rated' },
    { value: 'sales', label: 'Top Sales' },
    { value: 'orders', label: 'Most Orders' },
    { value: 'fulfillment', label: 'Best Fulfillment' }
  ];

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(PerformanceSelectors.selectLeaderboard)
      .pipe(takeUntil(this.destroy$))
      .subscribe(leaderboard => this.leaderboard = leaderboard);

    this.store.select(PerformanceSelectors.selectPerformanceLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.loadLeaderboard();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadLeaderboard() {
    this.store.dispatch(PerformanceActions.loadLeaderboard({
      filters: {
        metric: (this.categoryFilter as 'rating' | 'orders' | 'revenue') || 'rating'
      }
    }));
  }

  selectCategory(category: string) {
    this.categoryFilter = category;
    this.loadLeaderboard();
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getMetricLabel(): string {
    const labels: Record<string, string> = {
      overall: 'Score',
      rating: 'Rating',
      sales: 'Sales',
      orders: 'Orders',
      fulfillment: 'Fulfillment %'
    };
    return labels[this.categoryFilter] || 'Score';
  }

  getMetricValue(entry: LeaderboardEntry): string {
    switch (this.categoryFilter) {
      case 'rating': return (entry.metrics?.rating || 0).toFixed(1) + ' ⭐';
      case 'sales': return '₹' + (entry.metrics?.totalRevenue || 0).toLocaleString();
      case 'orders': return (entry.metrics?.totalOrders || 0).toLocaleString();
      case 'fulfillment': return (100 - (entry.metrics?.cancellationRate || 0)) + '%';
      default: return (entry.grade?.score || 0).toString();
    }
  }
}
