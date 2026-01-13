// ============================================
// SETTLEMENT PENDING COMPONENT
// Admin - Pending Settlements
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as FinanceActions from '../../../../state/finance/finance.actions';
import * as FinanceSelectors from '../../../../state/finance/finance.selectors';
import { Settlement } from '../../../../core/models/finance.model';

@Component({
  selector: 'app-settlement-pending',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './settlement-pending.component.html'
})
export class SettlementPendingComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  pendingSettlements: Settlement[] = [];
  loading = false;
  selectedIds: string[] = [];
  allSelected = false;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(FinanceSelectors.selectPendingSettlements)
      .pipe(takeUntil(this.destroy$))
      .subscribe(settlements => this.pendingSettlements = settlements);

    this.store.select(FinanceSelectors.selectFinanceLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(FinanceActions.loadSettlements({ filters: { status: 'pending' } }));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getTotalPending(): number {
    return this.pendingSettlements.reduce((sum, s) => sum + s.netAmount, 0);
  }

  isSelected(id: string): boolean {
    return this.selectedIds.includes(id);
  }

  toggleSelection(id: string) {
    if (this.isSelected(id)) {
      this.selectedIds = this.selectedIds.filter(i => i !== id);
    } else {
      this.selectedIds.push(id);
    }
    this.allSelected = this.selectedIds.length === this.pendingSettlements.length;
  }

  selectAll() {
    if (this.allSelected) {
      this.selectedIds = [];
      this.allSelected = false;
    } else {
      this.selectedIds = this.pendingSettlements.map(s => s._id);
      this.allSelected = true;
    }
  }

  processSettlement(settlement: Settlement) {
    if (confirm(`Process settlement ${settlement.settlementId}?`)) {
      this.store.dispatch(FinanceActions.paySettlement({ id: settlement._id, data: { utrNumber: '', bankReference: '', paymentMode: 'neft' } }));
    }
  }

  processSelected() {
    if (this.selectedIds.length > 0 && confirm(`Process ${this.selectedIds.length} settlements?`)) {
      this.selectedIds.forEach(id => {
        this.store.dispatch(FinanceActions.paySettlement({ id, data: { utrNumber: '', bankReference: '', paymentMode: 'neft' } }));
      });
      this.selectedIds = [];
      this.allSelected = false;
    }
  }
}
