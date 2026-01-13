import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil, catchError, of } from 'rxjs';
import { TicketStats, Ticket, TicketNotification } from '../../../../../core/models/support.model';
import { SupportService } from '../../../../../core/services/support.service';
import * as SupportActions from '../../../../../state/support/support.actions';
import { selectStats, selectStatsLoading, selectAllTickets } from '../../../../../state/support/support.selectors';

@Component({
  selector: 'app-support-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class SupportDashboardComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private supportService = inject(SupportService);
  private destroy$ = new Subject<void>();

  stats: TicketStats | null = null;
  statsLoading = true;
  recentTickets: Ticket[] = [];
  notifications: TicketNotification[] = [];
  unreadCount = 0;

  ngOnInit(): void {
    // Load dashboard stats
    this.store.dispatch(SupportActions.loadDashboardStats());
  //  console.log('Dispatched loadDashboardStats', new Date().toISOString());
    this.store.dispatch(SupportActions.loadTickets({ params: { limit: 5, sort: '-createdAt' } }));

    // Subscribe to stats
    this.store.select(selectStats)
      .pipe(takeUntil(this.destroy$))
      .subscribe(stats => this.stats = stats);

    this.store.select(selectStatsLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading: boolean) => this.statsLoading = loading);

    this.store.select(selectAllTickets)
      .pipe(takeUntil(this.destroy$))
      .subscribe((tickets: Ticket[]) => this.recentTickets = (tickets || []).slice(0, 5));

    // TODO: Uncomment when backend notifications endpoint is ready
    // this.supportService.getNotifications(10)
    //   .pipe(
    //     takeUntil(this.destroy$),
    //     catchError(() => of([]))
    //   )
    //   .subscribe((notifications: TicketNotification[]) => this.notifications = notifications);

    // this.supportService.unreadCount$
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe((count: number) => this.unreadCount = count);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'open': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'in_progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'waiting_customer': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      'waiting_admin': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      'resolved': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'closed': 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
    };
    return colors[status] || colors['open'];
  }

  getPriorityColor(priority: string): string {
    const colors: { [key: string]: string } = {
      'low': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
      'medium': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      'high': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      'urgent': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    };
    return colors[priority] || colors['medium'];
  }

  getPriorityIcon(priority: string): string {
    const icons: { [key: string]: string } = {
      'low': '↓',
      'medium': '→',
      'high': '↑',
      'urgent': '⚡'
    };
    return icons[priority] || '→';
  }

  formatTime(date: string): string {
    const now = new Date();
    const ticketDate = new Date(date);
    const diffMs = now.getTime() - ticketDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return ticketDate.toLocaleDateString();
  }

  formatMinutes(minutes: number): string {
    if (minutes < 60) return `${Math.round(minutes)}m`;
    return `${Math.round(minutes / 60)}h`;
  }

  formatMs(ms: number): string {
    const minutes = Math.floor(ms / 60000);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  }

  formatHours(hours: number): string {
    if (hours < 24) return `${Math.round(hours)}h`;
    return `${Math.round(hours / 24)}d`;
  }

  getNotificationIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'new_ticket': '🎫',
      'new_reply': '💬',
      'status_change': '🔄',
      'assignment': '👤',
      'priority_change': '⚡'
    };
    return icons[type] || '🔔';
  }

  markNotificationAsRead(notification: TicketNotification): void {
    if (!notification.isRead) {
      this.supportService.markNotificationAsRead(notification._id).subscribe();
    }
  }

  markAllAsRead(): void {
    this.supportService.markAllNotificationsAsRead().subscribe();
  }

  refreshStats(): void {
    this.store.dispatch(SupportActions.loadDashboardStats());
  }

  get totalTickets(): number {
    if (!this.stats?.byStatus) return 0;
    return Object.values(this.stats.byStatus).reduce((sum, count) => sum + count, 0);
  }

  getCategoryPercentage(category: string): number {
    if (!this.stats?.byCategory) return 0;
    const total = Object.values(this.stats.byCategory).reduce((sum, count) => sum + count, 0);
    if (!total) return 0;
    return Math.round((this.stats.byCategory[category] / total) * 100);
  }

  get topCategories(): { name: string; count: number; percentage: number }[] {
    if (!this.stats?.byCategory) return [];
    const total = Object.values(this.stats.byCategory).reduce((sum, count) => sum + count, 0);
    return Object.entries(this.stats.byCategory)
      .map(([name, count]) => ({
        name,
        count: count as number,
        percentage: total ? Math.round(((count as number) / total) * 100) : 0
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }
}
