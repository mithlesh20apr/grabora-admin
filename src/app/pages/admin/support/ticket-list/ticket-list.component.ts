// ============================================
// TICKET LIST COMPONENT
// Admin - Support Tickets Overview
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminSupportActions from '../../../../state/admin-support/admin-support.actions';
import * as AdminSupportSelectors from '../../../../state/admin-support/admin-support.selectors';
import { SupportTicket } from '../../../../core/models/support-ticket.model';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './ticket-list.component.html'
})
export class TicketListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  tickets: SupportTicket[] = [];
  loading = false;
  searchTerm = '';
  statusFilter = '';
  priorityFilter = '';

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(AdminSupportSelectors.selectTickets)
      .pipe(takeUntil(this.destroy$))
      .subscribe(tickets => this.tickets = tickets ?? []);

    this.store.select(AdminSupportSelectors.selectSupportLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading ?? false);

    this.store.dispatch(AdminSupportActions.loadTickets({}));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStatusCount(status: string): number {
    return this.tickets.filter(t => t.status === status).length;
  }

  getPriorityClass(priority: string): string {
    const classes: Record<string, string> = {
      urgent: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      low: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    };
    return classes[priority] || classes['medium'];
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      open: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      in_progress: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      pending: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      resolved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      closed: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    };
    return classes[status] || classes['open'];
  }

  filterTickets() {
    this.store.dispatch(AdminSupportActions.loadTickets({
      filters: {
        status: this.statusFilter as any || undefined,
        priority: this.priorityFilter as any || undefined
      }
    }));
  }
}
