// ============================================
// ORDER MONITOR LIST COMPONENT
// Admin - All Orders Monitoring
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminOrderActions from '../../../../state/admin-order/admin-order.actions';
import * as AdminOrderSelectors from '../../../../state/admin-order/admin-order.selectors';
import { AdminOrder } from '../../../../core/models/admin-order.model';

@Component({
  selector: 'app-order-monitor-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './order-monitor-list.component.html'
})
export class OrderMonitorListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  orders: AdminOrder[] = [];
  loading = false;
  searchTerm = '';
  statusFilter = '';
  sellerFilter = '';
  dateFrom = '';
  dateTo = '';
  currentPage = 1;
  totalOrders = 0;
  hasMore = false;
  
  sellers: { id: string; name: string }[] = [];
  
  stats = {
    total: 0,
    pending: 0,
    processing: 0,
    delivered: 0,
    slaViolations: 0
  };

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(AdminOrderSelectors.selectAllAdminOrders)
      .pipe(takeUntil(this.destroy$))
      .subscribe(orders => this.orders = orders);

    this.store.select(AdminOrderSelectors.selectAdminOrderLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.select(AdminOrderSelectors.selectAdminOrderPagination)
      .pipe(takeUntil(this.destroy$))
      .subscribe(pagination => {
        if (pagination) {
          this.totalOrders = pagination.total;
        }
      });

    this.store.dispatch(AdminOrderActions.loadAdminOrders({}));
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

  filterOrders() {
    this.currentPage = 1;
    this.store.dispatch(AdminOrderActions.loadAdminOrders({
      filters: {
        status: (this.statusFilter as any) || undefined,
        sellerId: this.sellerFilter || undefined,
        search: this.searchTerm || undefined
      }
    }));
  }

  changePage(page: number) {
    this.currentPage = page;
    this.store.dispatch(AdminOrderActions.loadAdminOrders({
      filters: {
        page: this.currentPage,
        status: (this.statusFilter as any) || undefined
      }
    }));
  }

  escalateOrder(order: AdminOrder) {
    const reason = prompt('Enter escalation reason:');
    if (reason) {
      this.store.dispatch(AdminOrderActions.updateAdminOrderStatus({ id: order._id, data: { status: 'pending', reason: reason } }));
    }
  }

  exportOrders() {
    // Export functionality
    console.log('Export orders with filters:', {
      status: this.statusFilter,
      dateFrom: this.dateFrom,
      dateTo: this.dateTo
    });
  }
}
