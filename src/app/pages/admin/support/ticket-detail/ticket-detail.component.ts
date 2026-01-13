// ============================================
// TICKET DETAIL COMPONENT
// Admin - Support Ticket Detail
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as AdminSupportActions from '../../../../state/admin-support/admin-support.actions';
import * as AdminSupportSelectors from '../../../../state/admin-support/admin-support.selectors';
import { SupportTicket, TicketMessage } from '../../../../core/models/support-ticket.model';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './ticket-detail.component.html'
})
export class TicketDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  ticket: SupportTicket | null = null;
  loading = false;
  replyMessage = '';

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const ticketId = this.route.snapshot.params['id'];

    this.store.select(AdminSupportSelectors.selectSelectedTicket)
      .pipe(takeUntil(this.destroy$))
      .subscribe(ticket => this.ticket = ticket ?? null);

    this.store.select(AdminSupportSelectors.selectSupportLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading ?? false);

    if (ticketId) {
      this.store.dispatch(AdminSupportActions.loadTicketById({ ticketId }));
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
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

  sendReply() {
    if (this.ticket && this.replyMessage.trim()) {
      this.store.dispatch(AdminSupportActions.replyToTicket({
        ticketId: this.ticket._id,
        data: { message: this.replyMessage, isInternal: false }
      }));
      this.replyMessage = '';
    }
  }

  updateStatus(status: string) {
    if (this.ticket) {
      this.store.dispatch(AdminSupportActions.updateTicketStatus({
        ticketId: this.ticket._id,
        data: { status } as any
      }));
    }
  }

  updatePriority(priority: string) {
    if (this.ticket) {
      // TODO: Implement updateTicketPriority action when available
      console.log('Updating priority for ticket:', this.ticket._id, 'to:', priority);
    }
  }

  escalateTicket() {
    if (this.ticket && confirm('Escalate this ticket?')) {
      this.store.dispatch(AdminSupportActions.escalateTicket({ ticketId: this.ticket._id, data: {} as any }));
    }
  }
}
