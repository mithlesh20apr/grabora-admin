// ============================================
// BADGE MANAGEMENT COMPONENT
// Admin - Seller Badge Management
// ============================================

import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

import { AdminPerformanceService } from '../../../../core/services/admin-performance.service';
import { BadgeDefinition, BadgeType } from '../../../../core/models/performance.model';

// Badge type configuration with display info
interface BadgeConfig {
  type: BadgeType;
  name: string;
  icon: string;
  color: string;
  bgClass: string;
}

@Component({
  selector: 'app-badge-management',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './badge-management.component.html'
})
export class BadgeManagementComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private performanceService = inject(AdminPerformanceService);

  badges: BadgeDefinition[] = [];
  loading = false;
  showCreateBadge = false;
  showAwardModal = false;
  selectedBadge: BadgeDefinition | null = null;
  
  // Badge type configurations
  badgeConfigs: BadgeConfig[] = [
    { type: 'fassured', name: 'F-Assured', icon: '✓', color: 'blue', bgClass: 'bg-blue-100 dark:bg-blue-900/30' },
    { type: 'top_seller', name: 'Top Seller', icon: '🏆', color: 'yellow', bgClass: 'bg-yellow-100 dark:bg-yellow-900/30' },
    { type: 'trusted_seller', name: 'Trusted Seller', icon: '🛡️', color: 'green', bgClass: 'bg-green-100 dark:bg-green-900/30' },
    { type: 'fast_shipper', name: 'Fast Shipper', icon: '🚀', color: 'purple', bgClass: 'bg-purple-100 dark:bg-purple-900/30' },
    { type: 'quality_seller', name: 'Quality Seller', icon: '⭐', color: 'orange', bgClass: 'bg-orange-100 dark:bg-orange-900/30' },
    { type: 'verified_seller', name: 'Verified Seller', icon: '✔️', color: 'teal', bgClass: 'bg-teal-100 dark:bg-teal-900/30' }
  ];
  
  newBadge = {
    type: 'top_seller' as BadgeType,
    name: '',
    description: '',
    criteria: { minRating: 4, minOrders: 50, maxCancellation: 5 }
  };

  // Award form
  awardForm = {
    sellerId: '',
    reason: ''
  };

  constructor() {}

  ngOnInit() {
    this.loadBadges();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadBadges() {
    this.loading = true;
    this.performanceService.getBadges()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.badges = response.data?.badges || [];
          this.loading = false;
        },
        error: (error) => {
          console.error('Failed to load badges:', error);
          this.loading = false;
        }
      });
  }

  getBadgeConfig(type: string): BadgeConfig {
    return this.badgeConfigs.find(c => c.type === type) || 
      { type: type as BadgeType, name: type, icon: '🏅', color: 'gray', bgClass: 'bg-gray-100 dark:bg-gray-700' };
  }

  getBadgeIcon(type: string): string {
    return this.getBadgeConfig(type).icon;
  }

  getBadgeIconClass(type: string): string {
    return this.getBadgeConfig(type).bgClass;
  }

  getBadgeDisplayName(type: string): string {
    return this.getBadgeConfig(type).name;
  }

  getTotalActiveSellers(): number {
    return this.badges.reduce((sum, badge) => sum + (badge.activeSellers || 0), 0);
  }

  getTopBadges(): BadgeDefinition[] {
    return [...this.badges].sort((a, b) => (b.activeSellers || 0) - (a.activeSellers || 0)).slice(0, 3);
  }

  openAwardModal(badge: BadgeDefinition) {
    this.selectedBadge = badge;
    this.awardForm = { sellerId: '', reason: '' };
    this.showAwardModal = true;
  }

  awardBadgeToSeller() {
    if (!this.selectedBadge || !this.awardForm.sellerId) return;

    this.performanceService.awardBadge({
      sellerId: this.awardForm.sellerId,
      badgeType: this.selectedBadge.type,
      reason: this.awardForm.reason
    }).pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.showAwardModal = false;
          this.loadBadges(); // Refresh to update counts
        },
        error: (error) => {
          console.error('Failed to award badge:', error);
        }
      });
  }

  createBadge() {
    if (this.newBadge.name && this.newBadge.type) {
      // TODO: Implement createBadge API when available
      console.log('Creating badge:', this.newBadge);
      this.showCreateBadge = false;
      this.resetNewBadge();
    }
  }

  editBadge(badge: BadgeDefinition) {
    console.log('Edit badge:', badge);
  }

  deleteBadge(badge: BadgeDefinition) {
    if (confirm(`Delete badge "${badge.name}"?`)) {
      console.log('Deleting badge:', badge.type);
    }
  }

  resetNewBadge() {
    this.newBadge = {
      type: 'top_seller' as BadgeType,
      name: '',
      description: '',
      criteria: { minRating: 4, minOrders: 50, maxCancellation: 5 }
    };
  }
}
