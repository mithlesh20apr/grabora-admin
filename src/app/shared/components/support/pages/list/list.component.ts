import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { RouterLink, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { Ticket, TicketListParams, TicketStatus, TicketPriority, TicketCategory } from '../../../../../core/models/support.model';
import * as SupportActions from '../../../../../state/support/support.actions';
import { 
  selectAllTickets, 
  selectTicketsLoading, 
  selectPagination, 
  selectFilters 
} from '../../../../../state/support/support.selectors';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterModule, FormsModule, TitleCasePipe],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css']
})
export class TicketListComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  // Expose Math for template
  Math = Math;

  tickets: Ticket[] = [];
  loading = true;
  pagination: any = null;
  filters: TicketListParams = {};

  // Filter options
  statusOptions: { value: TicketStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'All Status' },
    { value: 'open', label: 'Open' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'waiting_customer', label: 'Waiting Customer' },
    { value: 'waiting_admin', label: 'Waiting Admin' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'closed', label: 'Closed' }
  ];

  priorityOptions: { value: TicketPriority | 'all'; label: string }[] = [
    { value: 'all', label: 'All Priority' },
    { value: 'urgent', label: 'Urgent' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' }
  ];

  categoryOptions: { value: TicketCategory | 'all'; label: string }[] = [
    { value: 'all', label: 'All Categories' },
    { value: 'order', label: 'Order' },
    { value: 'payment', label: 'Payment' },
    { value: 'delivery', label: 'Delivery' },
    { value: 'refund', label: 'Refund' },
    { value: 'product', label: 'Product' },
    { value: 'account', label: 'Account' },
    { value: 'technical', label: 'Technical' },
    { value: 'feedback', label: 'Feedback' },
    { value: 'other', label: 'Other' }
  ];

  searchQuery = '';
  selectedStatus: TicketStatus | 'all' = 'all';
  selectedPriority: TicketPriority | 'all' = 'all';
  selectedCategory: TicketCategory | 'all' = 'all';

  // Bulk selection
  selectedTickets = new Set<string>();
  selectAll = false;

  ngOnInit(): void {
    // Subscribe to store
    this.store.select(selectAllTickets)
      .pipe(takeUntil(this.destroy$))
      .subscribe(tickets => this.tickets = tickets);

    this.store.select(selectTicketsLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.select(selectPagination)
      .pipe(takeUntil(this.destroy$))
      .subscribe(pagination => this.pagination = pagination);

    this.store.select(selectFilters)
      .pipe(takeUntil(this.destroy$))
      .subscribe(filters => {
        this.filters = filters;
        this.selectedStatus = filters.status || 'all';
        this.selectedPriority = filters.priority || 'all';
        this.selectedCategory = filters.category || 'all';
        this.searchQuery = filters.search || '';
      });

    // Setup search debounce
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(query => {
      this.loadTickets({ search: query, page: 1 });
    });

    // Initial load
    this.loadTickets({});
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTickets(params: TicketListParams): void {
    const mergedParams = { ...this.filters, ...params };
    this.store.dispatch(SupportActions.loadTickets({ params: mergedParams }));
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchSubject.next(value);
  }

  onStatusChange(): void {
    this.loadTickets({ status: this.selectedStatus, page: 1 });
  }

  onPriorityChange(): void {
    this.loadTickets({ priority: this.selectedPriority, page: 1 });
  }

  onCategoryChange(): void {
    this.loadTickets({ category: this.selectedCategory, page: 1 });
  }

  onPageChange(page: number): void {
    this.loadTickets({ page });
    this.clearSelection();
  }

  refreshList(): void {
    this.loadTickets({ page: 1 });
    this.clearSelection();
  }

  clearFilters(): void {
    this.selectedStatus = 'all';
    this.selectedPriority = 'all';
    this.selectedCategory = 'all';
    this.searchQuery = '';
    this.loadTickets({ 
      status: 'all', 
      priority: 'all', 
      category: 'all', 
      search: '', 
      page: 1 
    });
  }

  // Bulk selection
  toggleSelectAll(): void {
    if (this.selectAll) {
      this.selectedTickets.clear();
      this.selectAll = false;
    } else {
      this.tickets.forEach(t => this.selectedTickets.add(t._id));
      this.selectAll = true;
    }
  }

  toggleSelect(ticketId: string): void {
    if (this.selectedTickets.has(ticketId)) {
      this.selectedTickets.delete(ticketId);
    } else {
      this.selectedTickets.add(ticketId);
    }
    this.selectAll = this.selectedTickets.size === this.tickets.length;
  }

  isSelected(ticketId: string): boolean {
    return this.selectedTickets.has(ticketId);
  }

  clearSelection(): void {
    this.selectedTickets.clear();
    this.selectAll = false;
  }

  // Bulk actions
  onBulkUpdateStatus(): void {
    const ticketIds = Array.from(this.selectedTickets);
    // TODO: Implement modal to select new status
    // For now, navigate to first selected ticket for individual update
    if (ticketIds.length === 1) {
      window.location.href = `/dashboard/support/tickets/${ticketIds[0]}`;
    } else {
      alert(`Bulk status update for ${ticketIds.length} tickets coming soon. Please update tickets individually for now.`);
    }
  }

  onBulkAssign(): void {
    const ticketIds = Array.from(this.selectedTickets);
    // TODO: Implement modal to select assignee
    // For now, navigate to first selected ticket for individual assignment
    if (ticketIds.length === 1) {
      window.location.href = `/dashboard/support/tickets/${ticketIds[0]}`;
    } else {
      alert(`Bulk assignment for ${ticketIds.length} tickets coming soon. Please assign tickets individually for now.`);
    }
  }

  // Helpers
  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'open': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'in_progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'waiting_customer': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      'waiting_admin': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      'resolved': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'closed': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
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

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  get hasFilters(): boolean {
    return this.selectedStatus !== 'all' || 
           this.selectedPriority !== 'all' || 
           this.selectedCategory !== 'all' || 
           !!this.searchQuery;
  }

  get pageNumbers(): number[] {
    if (!this.pagination) return [];
    const pages: number[] = [];
    const total = this.pagination.totalPages;
    const current = this.pagination.page;
    
    for (let i = Math.max(1, current - 2); i <= Math.min(total, current + 2); i++) {
      pages.push(i);
    }
    return pages;
  }
}
