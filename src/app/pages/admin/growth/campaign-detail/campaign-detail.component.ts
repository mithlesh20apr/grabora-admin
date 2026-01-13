// ============================================
// CAMPAIGN DETAIL COMPONENT
// Admin - Campaign Details & Management
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as GrowthActions from '../../../../state/growth/growth.actions';
import * as GrowthSelectors from '../../../../state/growth/growth.selectors';
import { Campaign } from '../../../../core/models/growth.model';

@Component({
  selector: 'app-campaign-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './campaign-detail.component.html'
})
export class CampaignDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  campaign: Campaign | null = null;
  participants: any[] = [];
  loading = false;
  showEditModal = false;
  showAddParticipantModal = false;

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const campaignId = this.route.snapshot.paramMap.get('id');

    this.store.select(GrowthSelectors.selectSelectedCampaign)
      .pipe(takeUntil(this.destroy$))
      .subscribe(campaign => this.campaign = campaign ?? null);

    this.store.select(GrowthSelectors.selectGrowthLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading ?? false);

    if (campaignId) {
      this.store.dispatch(GrowthActions.loadCampaignById({ campaignId }));
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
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

  getDuration(): number {
    if (!this.campaign) return 0;
    const start = new Date(this.campaign.startDate).getTime();
    const end = new Date(this.campaign.endDate).getTime();
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  }

  getProgress(): number {
    if (!this.campaign) return 0;
    const start = new Date(this.campaign.startDate).getTime();
    const end = new Date(this.campaign.endDate).getTime();
    const now = Date.now();
    if (now < start) return 0;
    if (now > end) return 100;
    return Math.round(((now - start) / (end - start)) * 100);
  }

  getRemainingDays(): number {
    if (!this.campaign) return 0;
    const end = new Date(this.campaign.endDate).getTime();
    const now = Date.now();
    if (now > end) return 0;
    return Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  }

  calculateROI(): number {
    if (!this.campaign || !this.campaign.budget) return 0;
    const revenue = (this.campaign as any).totalRevenue || 0;
    return Math.round(((revenue - this.campaign.budget) / this.campaign.budget) * 100);
  }

  activateCampaign() {
    if (this.campaign) {
      this.store.dispatch(GrowthActions.updateCampaign({ 
        campaignId: this.campaign._id || '', 
        data: { isActive: true }
      }));
    }
  }

  pauseCampaign() {
    if (this.campaign) {
      this.store.dispatch(GrowthActions.updateCampaign({ 
        campaignId: this.campaign._id || '', 
        data: { isActive: false }
      }));
    }
  }

  resumeCampaign() {
    if (this.campaign) {
      this.store.dispatch(GrowthActions.updateCampaign({ 
        campaignId: this.campaign._id || '', 
        data: { isActive: true }
      }));
    }
  }

  duplicateCampaign() {
    if (this.campaign) {
      // Duplicate functionality - create new campaign with same data
      console.log('Duplicate campaign:', this.campaign._id);
    }
  }

  removeParticipant(participant: any) {
    if (this.campaign && confirm(`Remove ${participant.storeName || participant.sellerName} from campaign?`)) {
      // Remove participant - would need a specific action
      console.log('Remove participant:', participant.sellerId);
    }
  }

  exportReport() {
    // Export campaign report
    console.log('Exporting report...');
  }

  sendNotification() {
    // Send notification to participants
    console.log('Sending notification...');
  }

  deleteCampaign() {
    if (this.campaign && confirm('Are you sure you want to delete this campaign?')) {
      this.store.dispatch(GrowthActions.deleteCampaign({ campaignId: this.campaign._id || '' }));
    }
  }
}
