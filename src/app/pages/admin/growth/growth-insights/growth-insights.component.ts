// ============================================
// GROWTH INSIGHTS COMPONENT
// Admin - Growth Analytics Dashboard
// ============================================

import { Component, OnInit, OnDestroy, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as GrowthActions from '../../../../state/growth/growth.actions';
import * as GrowthSelectors from '../../../../state/growth/growth.selectors';
import { GrowthInsights, GrowthStats, GrowthOpportunity, TopGrowingSeller, SellerNeedingAttention } from '../../../../core/models/growth.model';

@Component({
  selector: 'app-growth-insights',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './growth-insights.component.html'
})
export class GrowthInsightsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  Math = Math;

  dateRange = '30d';
  
  // Signals for state
  loading = signal(false);
  error = signal<string | null>(null);
  
  // Store data signals
  storeInsights = signal<GrowthInsights | null>(null);
  storeStats = signal<GrowthStats | null>(null);
  storeOpportunities = signal<GrowthOpportunity[]>([]);

  // Computed insights from store - maps API response to display format
  insights = computed(() => {
    const insightsData = this.storeInsights();
    const stats = this.storeStats();
    
    // Map from GrowthInsights (API response) structure
    if (insightsData?.overview) {
      const overview = insightsData.overview;
      return {
        newSellers: overview.newSellers || 0,
        newSellersTrend: this.parseGrowthPercentage(overview.newSellersGrowth),
        activeSellers: overview.activeSellers || 0,
        activeSellersTrend: this.parseGrowthPercentage(overview.activeGrowth),
        totalGMV: this.calculateTotalGMV(insightsData.topGrowing),
        gmvTrend: 0,
        avgRating: stats?.averages?.rating ? parseFloat(stats.averages.rating) : 0,
        ratingTrend: 0,
        avgProductsPerSeller: 0,
        avgOrderValue: stats?.averages?.revenue ? stats.averages.revenue / Math.max(stats.averages.orders, 1) : 0,
        fulfillmentRate: 0,
        returnRate: 0,
        churnRate: 0,
        avgResponseTime: 0
      };
    }
    
    // Map from GrowthStats structure
    if (stats) {
      return {
        newSellers: stats.newInPeriod || 0,
        newSellersTrend: 0,
        activeSellers: stats.active || 0,
        activeSellersTrend: 0,
        totalGMV: stats.averages?.revenue || 0,
        gmvTrend: 0,
        avgRating: stats.averages?.rating ? parseFloat(stats.averages.rating) : 0,
        ratingTrend: 0,
        avgProductsPerSeller: 0,
        avgOrderValue: stats.averages?.revenue ? stats.averages.revenue / Math.max(stats.averages.orders, 1) : 0,
        fulfillmentRate: 0,
        returnRate: 0,
        churnRate: 0,
        avgResponseTime: 0
      };
    }
    
    // Fallback for initial load
    return {
      newSellers: 0,
      newSellersTrend: 0,
      activeSellers: 0,
      activeSellersTrend: 0,
      totalGMV: 0,
      gmvTrend: 0,
      avgRating: 0,
      ratingTrend: 0,
      avgProductsPerSeller: 0,
      avgOrderValue: 0,
      fulfillmentRate: 0,
      returnRate: 0,
      churnRate: 0,
      avgResponseTime: 0
    };
  });

  // Computed growth data from top growing sellers
  growthData = computed(() => {
    const insightsData = this.storeInsights();
    if (insightsData?.topGrowing && Array.isArray(insightsData.topGrowing) && insightsData.topGrowing.length > 0) {
      // Create monthly aggregation from top growing data
      return insightsData.topGrowing.slice(0, 7).map((seller, index) => ({
        label: seller.seller?.storeName?.substring(0, 3) || `S${index + 1}`,
        value: seller.orderCount || 0
      }));
    }
    return [];
  });

  maxGrowthValue = computed(() => {
    const data = this.growthData();
    if (data.length === 0) return 100;
    return Math.max(...data.map(d => d.value), 100);
  });

  // Computed category distribution - needs attention sellers by issue type
  categoryDistribution = computed(() => {
    const insightsData = this.storeInsights();
    if (insightsData?.needsAttention && Array.isArray(insightsData.needsAttention)) {
      const issueTypes: { [key: string]: number } = {};
      
      insightsData.needsAttention.forEach(item => {
        item.issues?.forEach(issue => {
          const typeName = this.formatIssueType(issue.type);
          issueTypes[typeName] = (issueTypes[typeName] || 0) + 1;
        });
      });
      
      const total = Object.values(issueTypes).reduce((a, b) => a + b, 0) || 1;
      const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-purple-500', 'bg-gray-500'];
      
      return Object.entries(issueTypes).slice(0, 5).map(([name, count], index) => ({
        name,
        percentage: Math.round((count / total) * 100),
        color: colors[index % colors.length]
      }));
    }
    
    const stats = this.storeStats();
    if (stats?.byStatus) {
      const total = (stats.byStatus.active || 0) + (stats.byStatus.suspended || 0) + (stats.byStatus.blocked || 0) || 1;
      return [
        { name: 'Active', percentage: Math.round((stats.byStatus.active / total) * 100), color: 'bg-green-500' },
        { name: 'Suspended', percentage: Math.round((stats.byStatus.suspended / total) * 100), color: 'bg-yellow-500' },
        { name: 'Blocked', percentage: Math.round((stats.byStatus.blocked / total) * 100), color: 'bg-red-500' }
      ].filter(item => item.percentage > 0);
    }
    
    return [];
  });

  // Computed top sellers from store
  topSellers = computed(() => {
    const insightsData = this.storeInsights();
    if (insightsData?.topGrowing && Array.isArray(insightsData.topGrowing)) {
      return insightsData.topGrowing.slice(0, 5).map((item: TopGrowingSeller) => ({
        name: item.seller?.storeName || 'Unknown Seller',
        category: 'N/A', // Category not available in SellerReference
        revenue: item.revenue || 0
      }));
    }
    return [];
  });

  // Computed conversion funnel from stats
  conversionFunnel = computed(() => {
    const stats = this.storeStats();
    if (stats) {
      const total = stats.total || 1;
      return [
        { label: 'Total Registered', count: stats.total || 0, percentage: 100 },
        { label: 'Approved', count: stats.approved || 0, percentage: Math.round((stats.approved || 0) / total * 100) },
        { label: 'Active', count: stats.active || 0, percentage: Math.round((stats.active || 0) / total * 100) },
        { label: 'Featured', count: stats.featured || 0, percentage: Math.round((stats.featured || 0) / total * 100) },
        { label: 'Boosted', count: stats.boosted || 0, percentage: Math.round((stats.boosted || 0) / total * 100) }
      ];
    }
    return [];
  });

  // Computed recommendations from opportunities and needs attention
  recommendations = computed(() => {
    const opportunities = this.storeOpportunities();
    const insightsData = this.storeInsights();
    const recs: any[] = [];
    
    // Add from growth opportunities
    if (opportunities && opportunities.length > 0) {
      opportunities.slice(0, 2).forEach(opp => {
        recs.push({
          title: this.formatOpportunityTitle(opp.type),
          description: opp.recommendation || `${opp.storeName || 'Seller'} shows potential for growth`,
          icon: this.getIconPath(opp.type),
          iconBg: this.getIconBg(opp.priority),
          iconColor: this.getIconColor(opp.priority),
          link: '/dashboard/admin/growth/featured'
        });
      });
    }
    
    // Add from needs attention
    if (insightsData?.needsAttention && insightsData.needsAttention.length > 0) {
      const attentionCount = insightsData.needsAttention.length;
      recs.push({
        title: 'Review Sellers',
        description: `${attentionCount} sellers need attention due to performance issues`,
        icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
        iconBg: 'bg-red-100 dark:bg-red-900/30',
        iconColor: 'text-red-600 dark:text-red-400',
        link: '/dashboard/admin/sellers'
      });
    }
    
    // Fallback recommendations if empty
    if (recs.length === 0) {
      return [
        {
          title: 'Launch Flash Sale',
          description: 'Create campaigns to boost seller engagement and sales',
          icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
          iconBg: 'bg-yellow-100 dark:bg-yellow-900/30',
          iconColor: 'text-yellow-600 dark:text-yellow-400',
          link: '/dashboard/admin/growth/campaigns/create'
        },
        {
          title: 'Onboard New Sellers',
          description: 'Review pending applications and approve new sellers',
          icon: 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z',
          iconBg: 'bg-blue-100 dark:bg-blue-900/30',
          iconColor: 'text-blue-600 dark:text-blue-400',
          link: '/dashboard/admin/sellers/pending'
        },
        {
          title: 'Feature Top Performers',
          description: 'Highlight top-performing sellers on the homepage',
          icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
          iconBg: 'bg-purple-100 dark:bg-purple-900/30',
          iconColor: 'text-purple-600 dark:text-purple-400',
          link: '/dashboard/admin/growth/featured'
        }
      ];
    }
    
    return recs;
  });

  constructor(private store: Store) {}

  ngOnInit() {
    this.subscribeToStore();
    this.loadInsights();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private subscribeToStore() {
    // Subscribe to loading state
    this.store.select(GrowthSelectors.selectGrowthLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading.set(loading));

    // Subscribe to error state
    this.store.select(GrowthSelectors.selectGrowthError)
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => this.error.set(error));

    // Subscribe to insights
    this.store.select(GrowthSelectors.selectGrowthInsights)
      .pipe(takeUntil(this.destroy$))
      .subscribe(insights => this.storeInsights.set(insights));

    // Subscribe to stats
    this.store.select(GrowthSelectors.selectGrowthStats)
      .pipe(takeUntil(this.destroy$))
      .subscribe(stats => this.storeStats.set(stats));

    // Subscribe to opportunities
    this.store.select(GrowthSelectors.selectGrowthOpportunities)
      .pipe(takeUntil(this.destroy$))
      .subscribe(opportunities => this.storeOpportunities.set(opportunities));
  }

  loadInsights() {
    this.store.dispatch(GrowthActions.loadGrowthInsights({ period: this.dateRange }));
    this.store.dispatch(GrowthActions.loadGrowthOpportunities({}));
  }

  getTrendClass(trend: number): string {
    if (trend >= 0) {
      return 'text-green-600 dark:text-green-400';
    }
    return 'text-red-600 dark:text-red-400';
  }

  exportData() {
    const data = {
      insights: this.insights(),
      growthData: this.growthData(),
      categoryDistribution: this.categoryDistribution(),
      topSellers: this.topSellers(),
      conversionFunnel: this.conversionFunnel(),
      exportDate: new Date().toISOString(),
      period: this.dateRange
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `growth-insights-${this.dateRange}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  private parseGrowthPercentage(growth: string | undefined): number {
    if (!growth) return 0;
    const match = growth.match(/-?\d+\.?\d*/);
    return match ? parseFloat(match[0]) : 0;
  }

  private calculateTotalGMV(topGrowing: TopGrowingSeller[] | undefined): number {
    if (!topGrowing || !Array.isArray(topGrowing)) return 0;
    return topGrowing.reduce((sum, seller) => sum + (seller.revenue || 0), 0);
  }

  private formatIssueType(type: string): string {
    const typeMap: { [key: string]: string } = {
      'low_rating': 'Low Rating',
      'high_cancellation': 'High Cancellations',
      'high_return': 'High Returns',
      'low_sales': 'Low Sales',
      'inactive': 'Inactive'
    };
    return typeMap[type] || type;
  }

  private formatOpportunityTitle(type: string): string {
    const typeMap: { [key: string]: string } = {
      'high_potential': 'High Potential Seller',
      'badge_upgrade': 'Badge Upgrade Ready',
      'underserved_category': 'Category Opportunity'
    };
    return typeMap[type] || 'Growth Opportunity';
  }

  private getIconPath(type: string): string {
    const icons: { [key: string]: string } = {
      'high_potential': 'M13 10V3L4 14h7v7l9-11h-7z',
      'badge_upgrade': 'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z',
      'underserved_category': 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
      'campaign': 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
      'default': 'M13 10V3L4 14h7v7l9-11h-7z'
    };
    return icons[type] || icons['default'];
  }

  private getIconBg(priority: string): string {
    const bgs: { [key: string]: string } = {
      'HIGH': 'bg-red-100 dark:bg-red-900/30',
      'MEDIUM': 'bg-yellow-100 dark:bg-yellow-900/30',
      'LOW': 'bg-blue-100 dark:bg-blue-900/30'
    };
    return bgs[priority] || bgs['MEDIUM'];
  }

  private getIconColor(priority: string): string {
    const colors: { [key: string]: string } = {
      'HIGH': 'text-red-600 dark:text-red-400',
      'MEDIUM': 'text-yellow-600 dark:text-yellow-400',
      'LOW': 'text-blue-600 dark:text-blue-400'
    };
    return colors[priority] || colors['MEDIUM'];
  }
}
