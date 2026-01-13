// ============================================
// CAMPAIGN LIST COMPONENT
// Admin - Marketing Campaigns Overview
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as GrowthActions from '../../../../state/growth/growth.actions';
import * as GrowthSelectors from '../../../../state/growth/growth.selectors';
import { Campaign } from '../../../../core/models/growth.model';

@Component({
  selector: 'app-campaign-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './campaign-list.component.html'
})
export class CampaignListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  campaigns: Campaign[] = [];
  filteredCampaigns: Campaign[] = [];
  loading = false;

  searchQuery = '';
  statusFilter = '';
  typeFilter = '';

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(GrowthSelectors.selectCampaigns)
      .pipe(takeUntil(this.destroy$))
      .subscribe(campaigns => {
        this.campaigns = campaigns ?? [];
        this.filterCampaigns();
      });

    this.store.select(GrowthSelectors.selectGrowthLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading ?? false);

    this.store.dispatch(GrowthActions.loadCampaigns({}));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  filterCampaigns() {
    this.filteredCampaigns = this.campaigns.filter(c => {
      const matchesSearch = !this.searchQuery || 
        c.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesStatus = !this.statusFilter || c.status === this.statusFilter;
      const matchesType = !this.typeFilter || c.type === this.typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }

  getCountByStatus(status: string): number {
    return this.campaigns.filter(c => c.status === status).length;
  }

  getTotalBudget(): number {
    return this.campaigns.reduce((sum, c) => sum + (c.budget || 0), 0);
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      draft: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      completed: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      paused: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    };
    return classes[status] || classes['draft'];
  }

  duplicateCampaign(campaign: Campaign) {
    // Dispatch action to duplicate campaign
    console.log('Duplicate campaign:', campaign._id);
  }
}
