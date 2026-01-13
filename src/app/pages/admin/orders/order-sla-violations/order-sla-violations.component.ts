// ============================================
// ORDER SLA VIOLATIONS COMPONENT
// Admin - SLA Breach Monitoring
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminOrderActions from '../../../../state/admin-order/admin-order.actions';
import * as AdminOrderSelectors from '../../../../state/admin-order/admin-order.selectors';
import { SlaViolation } from '../../../../core/models/admin-order.model';

@Component({
  selector: 'app-order-sla-violations',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './order-sla-violations.component.html'
})
export class OrderSlaViolationsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  violations: SlaViolation[] = [];
  loading = false;
  criticalCount = 0;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(AdminOrderSelectors.selectSlaViolations)
      .pipe(takeUntil(this.destroy$))
      .subscribe(violations => {
        this.violations = violations;
        this.criticalCount = violations.filter((v: SlaViolation) => v.severity === 'critical').length;
      });

    this.store.select(AdminOrderSelectors.selectAdminOrderLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.dispatch(AdminOrderActions.loadSlaViolations());
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getLateShipment(): number {
    return this.violations.filter(v => v.type === 'dispatch_delay').length;
  }

  getLateDelivery(): number {
    return this.violations.filter(v => v.type === 'delivery_delay').length;
  }

  getResponseTime(): number {
    return this.violations.filter(v => v.type === 'cancellation_breach').length;
  }

  getSeverityClass(severity: string): string {
    const classes: Record<string, string> = {
      critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      low: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
    };
    return classes[severity] || classes['medium'];
  }

  escalateOrder(order: SlaViolation) {
    const reason = prompt('Enter escalation reason:');
    if (reason) {
      this.store.dispatch(AdminOrderActions.updateAdminOrderStatus({ id: order.order._id, data: { status: 'pending', reason: reason } }));
    }
  }
}
