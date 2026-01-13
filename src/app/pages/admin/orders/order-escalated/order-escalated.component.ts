// ============================================
// ORDER ESCALATED COMPONENT
// Admin - Escalated Orders
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminOrderActions from '../../../../state/admin-order/admin-order.actions';
import * as AdminOrderSelectors from '../../../../state/admin-order/admin-order.selectors';
import { DelayedOrder } from '../../../../core/models/admin-order.model';

@Component({
  selector: 'app-order-escalated',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './order-escalated.component.html'
})
export class OrderEscalatedComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  escalatedOrders: DelayedOrder[] = [];
  loading = false;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(AdminOrderSelectors.selectDelayedOrders)
      .pipe(takeUntil(this.destroy$))
      .subscribe(orders => this.escalatedOrders = orders);

    this.store.select(AdminOrderSelectors.selectAdminOrderLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(AdminOrderActions.loadDelayedOrders());
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getOpenCount(): number {
    return this.escalatedOrders.filter(o => o.severity === 'critical').length;
  }

  getInProgressCount(): number {
    return this.escalatedOrders.filter(o => o.severity === 'high' || o.severity === 'medium').length;
  }

  getResolvedToday(): number {
    return this.escalatedOrders.filter(o => o.severity === 'low').length;
  }

  getEscalationStatusClass(status: string): string {
    const classes: Record<string, string> = {
      critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      low: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
    };
    return classes[status] || classes['medium'];
  }

  takeAction(order: DelayedOrder) {
    if (confirm(`Take action on order ${order.orderNumber}?`)) {
      this.store.dispatch(AdminOrderActions.updateAdminOrderStatus({ 
        id: order._id, 
        data: { status: 'confirmed', reason: 'Action taken' } 
      }));
    }
  }

  resolveEscalation(order: DelayedOrder) {
    const resolution = prompt('Enter resolution notes:');
    if (resolution) {
      this.store.dispatch(AdminOrderActions.updateAdminOrderStatus({ 
        id: order._id, 
        data: { status: 'delivered', reason: resolution } 
      }));
    }
  }
}
