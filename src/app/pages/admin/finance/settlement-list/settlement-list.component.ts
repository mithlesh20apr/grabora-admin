// ============================================
// SETTLEMENT LIST COMPONENT
// Admin - Settlements Overview
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as FinanceActions from '../../../../state/finance/finance.actions';
import * as FinanceSelectors from '../../../../state/finance/finance.selectors';
import { Settlement } from '../../../../core/models/finance.model';

@Component({
  selector: 'app-settlement-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './settlement-list.component.html'
})
export class SettlementListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  settlements: Settlement[] = [];
  loading = false;
  statusFilter = '';
  dateFrom = '';
  dateTo = '';

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(FinanceSelectors.selectSettlements)
      .pipe(takeUntil(this.destroy$))
      .subscribe(settlements => this.settlements = settlements);

    this.store.select(FinanceSelectors.selectFinanceLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(FinanceActions.loadSettlements({}));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getPendingCount(): number {
    return this.settlements.filter(s => s.status === 'pending').length;
  }

  getProcessingCount(): number {
    return this.settlements.filter(s => s.status === 'processing').length;
  }

  getCompletedToday(): number {
    const today = new Date().toDateString();
    return this.settlements.filter(s => 
      s.status === 'completed' && 
      new Date(s.paidAt || '').toDateString() === today
    ).length;
  }

  getTotalValue(): number {
    return this.settlements.reduce((sum, s) => sum + s.netAmount, 0);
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

  filterSettlements() {
    this.store.dispatch(FinanceActions.loadSettlements({
      filters: {
        status: (this.statusFilter as any) || undefined
      }
    }));
  }

  processSettlement(settlement: Settlement) {
    if (confirm(`Process settlement ${settlement.settlementId}?`)) {
      this.store.dispatch(FinanceActions.paySettlement({ id: settlement._id, data: { utrNumber: '', bankReference: '', paymentMode: 'neft' } }));
    }
  }

  processBulkSettlement() {
    if (confirm('Process all pending settlements?')) {
      const pending = this.settlements.filter(s => s.status === 'pending').map(s => s._id);
      if (pending.length > 0) {
        this.store.dispatch(FinanceActions.bulkPaySettlements({ data: { settlementIds: pending, paymentMode: 'neft' } }));
      }
    }
  }
}
