// ============================================
// SLA BREACHED COMPONENT
// Admin - SLA Breach Monitoring for Support
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminSupportActions from '../../../../state/admin-support/admin-support.actions';
import * as AdminSupportSelectors from '../../../../state/admin-support/admin-support.selectors';
import { SupportTicket } from '../../../../core/models/support-ticket.model';

@Component({
  selector: 'app-sla-breached',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sla-breached.component.html'
})
export class SlaBreachedComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  breachedTickets: SupportTicket[] = [];
  loading = false;
  criticalBreaches = 0;

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(AdminSupportSelectors.selectSlaBreachedTickets)
      .pipe(takeUntil(this.destroy$))
      .subscribe((tickets: SupportTicket[]) => {
        this.breachedTickets = tickets ?? [];
        this.criticalBreaches = (tickets ?? []).filter((t: SupportTicket) => this.isOverdue(t, 48)).length;
      });

    this.store.select(AdminSupportSelectors.selectSupportLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading ?? false);

    this.store.dispatch(AdminSupportActions.loadSlaBreachedTickets());
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getOverdueCount(hours: number): number {
    return this.breachedTickets.filter(t => this.isOverdue(t, hours)).length;
  }

  getUrgentCount(): number {
    return this.breachedTickets.filter(t => t.priority === 'critical').length;
  }

  isOverdue(ticket: SupportTicket, hours: number): boolean {
    const created = new Date(ticket.createdAt).getTime();
    const now = Date.now();
    return (now - created) > (hours * 60 * 60 * 1000);
  }

  getOverdueTime(ticket: SupportTicket): string {
    const created = new Date(ticket.createdAt).getTime();
    const now = Date.now();
    const hours = Math.floor((now - created) / (60 * 60 * 1000));
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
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

  assignToMe(ticket: SupportTicket) {
    this.store.dispatch(AdminSupportActions.assignTicket({ ticketId: ticket._id, data: { assignedTo: 'current_admin' } as any }));
  }
}
