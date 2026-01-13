// ============================================
// CAMPAIGN CREATE COMPONENT
// Admin - Create New Marketing Campaign
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as GrowthActions from '../../../../state/growth/growth.actions';
import * as GrowthSelectors from '../../../../state/growth/growth.selectors';

@Component({
  selector: 'app-campaign-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './campaign-create.component.html'
})
export class CampaignCreateComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  campaign: any = {
    name: '',
    description: '',
    type: '',
    status: 'draft',
    startDate: '',
    endDate: '',
    budget: 0,
    discountType: 'percentage',
    discountValue: 0,
    maxDiscountCap: 0,
    minSellerRating: 0,
    sellerTier: '',
    minProducts: 0,
    maxParticipants: 0,
    categories: [],
    termsAndConditions: ''
  };

  newCategory = '';
  submitting = false;

  constructor(
    private store: Store,
    private router: Router
  ) {}

  ngOnInit() {
    this.store.select(GrowthSelectors.selectGrowthLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.submitting = loading ?? false);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  addCategory(event: Event) {
    event.preventDefault();
    if (this.newCategory.trim() && !this.campaign.categories.includes(this.newCategory.trim())) {
      this.campaign.categories.push(this.newCategory.trim());
      this.newCategory = '';
    }
  }

  removeCategory(index: number) {
    this.campaign.categories.splice(index, 1);
  }

  saveDraft() {
    this.campaign.status = 'draft';
    this.store.dispatch(GrowthActions.createCampaign({ data: this.campaign }));
    this.router.navigate(['/dashboard/admin/growth/campaigns']);
  }

  createCampaign() {
    if (!this.campaign.name || !this.campaign.type || !this.campaign.startDate || !this.campaign.endDate) {
      alert('Please fill in all required fields');
      return;
    }
    this.store.dispatch(GrowthActions.createCampaign({ data: this.campaign }));
    this.router.navigate(['/dashboard/admin/growth/campaigns']);
  }
}
