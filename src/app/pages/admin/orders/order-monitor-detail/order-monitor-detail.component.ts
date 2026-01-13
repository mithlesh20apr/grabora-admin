// ============================================
// ORDER MONITOR DETAIL COMPONENT
// Admin - Order Detail View
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminOrderActions from '../../../../state/admin-order/admin-order.actions';
import * as AdminOrderSelectors from '../../../../state/admin-order/admin-order.selectors';
import { AdminOrder } from '../../../../core/models/admin-order.model';

@Component({
  selector: 'app-order-monitor-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './order-monitor-detail.component.html'
})
export class OrderMonitorDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  order: AdminOrder | null = null;
  loading = false;
  adminNotes = '';

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const orderId = this.route.snapshot.params['id'];

    this.store.select(AdminOrderSelectors.selectCurrentOrder)
      .pipe(takeUntil(this.destroy$))
      .subscribe(order => {
        this.order = order;
      });

    this.store.select(AdminOrderSelectors.selectAdminOrderLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    if (orderId) {
      this.store.dispatch(AdminOrderActions.loadAdminOrderById({ id: orderId }));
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
      shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    };
    return classes[status] || classes['pending'];
  }

  contactSeller() {
    if (this.order) {
      alert(`Contact seller: ${this.order.sellerId.storeName}`);
    }
  }

  escalateOrder() {
    if (this.order) {
      const reason = prompt('Enter escalation reason:');
      if (reason) {
        this.store.dispatch(AdminOrderActions.updateAdminOrderStatus({ 
          id: this.order._id, 
          data: { status: 'pending', reason: reason } 
        }));
      }
    }
  }

  cancelOrder() {
    if (this.order && confirm(`Cancel order ${this.order.orderNumber}?`)) {
      const reason = prompt('Enter cancellation reason:');
      if (reason) {
        this.store.dispatch(AdminOrderActions.updateAdminOrderStatus({ 
          id: this.order._id, 
          data: { status: 'cancelled', reason: reason } 
        }));
      }
    }
  }

  saveNotes() {
    if (this.order) {
      // Save notes functionality
      console.log('Saving notes:', this.adminNotes);
    }
  }
}
