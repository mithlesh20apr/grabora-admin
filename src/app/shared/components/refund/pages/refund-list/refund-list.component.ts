import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RefundService, Refund, RefundStats } from '../../../../../core/services/refund.service';
import { BadgeComponent } from '../../../ui/badge/badge.component';

@Component({
  selector: 'app-refund-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, BadgeComponent],
  templateUrl: './refund-list.component.html'
})
export class RefundListComponent implements OnInit {
  private refundService = inject(RefundService);

  Math = Math;
  refunds = signal<Refund[]>([]);
  stats = signal<RefundStats>({
    totalRefunds: 0,
    totalAmount: 0,
    avgRefundAmount: 0,
    processed: { count: 0, amount: 0 },
    pending: { count: 0, amount: 0 },
    failed: { count: 0, amount: 0 },
    byStatus: [],
    byType: []
  });

  loading = signal(true);
  error = signal<string | null>(null);

  // Pagination
  currentPage = signal(1);
  totalPages = signal(1);
  totalItems = signal(0);
  itemsPerPage = 20;

  // Filters
  selectedStatus = signal<string>('');
  searchQuery = signal('');

  ngOnInit(): void {
    this.loadRefunds();
    this.loadStats();
  }

  loadRefunds(): void {
    this.loading.set(true);
    this.error.set(null);

    const params = {
      page: this.currentPage(),
      limit: this.itemsPerPage,
      status: this.selectedStatus() || undefined,
      search: this.searchQuery() || undefined,
      sort: '-createdAt'
    };

    this.refundService.getRefunds(params).subscribe({
      next: (response) => {
        this.refunds.set(response.data);
        this.totalPages.set(response.meta.pages);
        this.totalItems.set(response.meta.total);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load refunds');
        this.loading.set(false);
      }
    });
  }

  loadStats(): void {
    this.refundService.getRefundStats().subscribe({
      next: (stats) => {
        this.stats.set(stats);
      },
      error: () => {
        // Keep default stats on error
      }
    });
  }

  onStatusChange(status: string): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
    this.loadRefunds();
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadRefunds();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadRefunds();
  }

  getStatusBadgeColor(status: string): 'success' | 'warning' | 'error' {
    const statusMap: Record<string, 'success' | 'warning' | 'error'> = {
      'processed': 'success',
      'created': 'warning',
      'failed': 'error'
    };
    return statusMap[status?.toLowerCase()] || 'warning';
  }

  getTypeBadgeColor(type: string): 'success' | 'warning' | 'error' {
    return type === 'full' ? 'error' : 'warning';
  }

  formatCurrency(amount: number, currency: string = 'INR'): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }

  formatDate(date: any): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getInitiatedByName(initiatedBy: any): string {
    if (!initiatedBy) return 'System';
    if (typeof initiatedBy === 'string') return initiatedBy;
    return initiatedBy.firstName && initiatedBy.lastName 
      ? `${initiatedBy.firstName} ${initiatedBy.lastName}` 
      : initiatedBy.email || initiatedBy.username || 'Admin';
  }
}
