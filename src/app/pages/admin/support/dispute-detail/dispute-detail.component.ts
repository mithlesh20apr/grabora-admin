// ============================================
// DISPUTE DETAIL COMPONENT
// Admin - Dispute Detail View
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminSupportActions from '../../../../state/admin-support/admin-support.actions';
import * as AdminSupportSelectors from '../../../../state/admin-support/admin-support.selectors';
import { Dispute } from '../../../../core/models/support-ticket.model';

@Component({
  selector: 'app-dispute-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './dispute-detail.component.html'
})
export class DisputeDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  dispute: Dispute | null = null;
  loading = false;
  resolution = {
    decision: '',
    refundAmount: 0,
    notes: ''
  };

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const disputeId = this.route.snapshot.params['id'];

    this.store.select(AdminSupportSelectors.selectSelectedDispute)
      .pipe(takeUntil(this.destroy$))
      .subscribe(dispute => this.dispute = dispute ?? null);

    this.store.select(AdminSupportSelectors.selectSupportLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading ?? false);

    if (disputeId) {
      this.store.dispatch(AdminSupportActions.loadDisputeById({ disputeId }));
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      open: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      under_review: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      resolved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      escalated: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
    };
    return classes[status] || classes['open'];
  }

  resolveDispute() {
    if (this.dispute && this.resolution.decision) {
      this.store.dispatch(AdminSupportActions.resolveDispute({
        disputeId: this.dispute._id,
        data: this.resolution as any
      }));
    }
  }

  contactCustomer() {
    alert('Opening customer contact modal...');
  }

  contactSeller() {
    alert('Opening seller contact modal...');
  }

  escalateDispute() {
    if (this.dispute && confirm('Escalate this dispute?')) {
      // TODO: Implement escalateDispute action when available
      console.log('Escalating dispute:', this.dispute._id);
    }
  }
}
