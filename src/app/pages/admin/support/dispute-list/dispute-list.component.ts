// ============================================
// DISPUTE LIST COMPONENT
// Admin - Disputes Overview
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminSupportActions from '../../../../state/admin-support/admin-support.actions';
import * as AdminSupportSelectors from '../../../../state/admin-support/admin-support.selectors';
import { Dispute } from '../../../../core/models/support-ticket.model';

@Component({
  selector: 'app-dispute-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './dispute-list.component.html'
})
export class DisputeListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  disputes: Dispute[] = [];
  loading = false;
  searchTerm = '';
  statusFilter = '';
  typeFilter = '';

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(AdminSupportSelectors.selectDisputes)
      .pipe(takeUntil(this.destroy$))
      .subscribe(disputes => this.disputes = disputes ?? []);

    this.store.select(AdminSupportSelectors.selectSupportLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading ?? false);

    this.store.dispatch(AdminSupportActions.loadDisputes({}));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStatusCount(status: string): number {
    return this.disputes.filter(d => d.status === status).length;
  }

  getTotalValue(): number {
    return this.disputes.reduce((sum, d) => sum + (d.amount || d.claimAmount || 0), 0);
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

  getTypeClass(type: string): string {
    const classes: Record<string, string> = {
      refund: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      product_quality: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      delivery: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      fraud: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    };
    return classes[type] || classes['refund'];
  }

  filterDisputes() {
    this.store.dispatch(AdminSupportActions.loadDisputes({
      filters: {
        status: this.statusFilter as any || undefined
      }
    }));
  }
}
