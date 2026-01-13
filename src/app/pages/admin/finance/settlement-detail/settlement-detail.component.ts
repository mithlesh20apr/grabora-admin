// ============================================
// SETTLEMENT DETAIL COMPONENT
// Admin - Settlement Detail View
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as FinanceActions from '../../../../state/finance/finance.actions';
import * as FinanceSelectors from '../../../../state/finance/finance.selectors';
import { Settlement } from '../../../../core/models/finance.model';

@Component({
  selector: 'app-settlement-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './settlement-detail.component.html'
})
export class SettlementDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  settlement: Settlement | null = null;
  loading = false;

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const settlementId = this.route.snapshot.params['id'];

    this.store.select(FinanceSelectors.selectSelectedSettlement)
      .pipe(takeUntil(this.destroy$))
      .subscribe(settlement => this.settlement = settlement ?? null);

    this.store.select(FinanceSelectors.selectFinanceLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    if (settlementId) {
      this.store.dispatch(FinanceActions.setSelectedSettlement({ settlementId }));
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    };
    return classes[status] || classes['pending'];
  }

  processSettlement() {
    if (this.settlement && confirm('Process this settlement?')) {
      this.store.dispatch(FinanceActions.paySettlement({ id: this.settlement._id, data: { utrNumber: '', bankReference: '', paymentMode: 'neft' } }));
    }
  }
}
