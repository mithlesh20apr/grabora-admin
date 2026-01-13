import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrderTrackingService, OrderTracking, OrderListResponse } from '../../../../../core/services/order-tracking.service';
import { BadgeComponent } from '../../../ui/badge/badge.component';

@Component({
  selector: 'app-tracking-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, BadgeComponent],
  templateUrl: './tracking.component.html'
})
export class TrackingListComponent implements OnInit {
  private trackingService = inject(OrderTrackingService);
  Math = Math;

  orders = signal<OrderTracking[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  
  // Filters
  selectedStatus = signal<string>('packed,shipped'); // Default to in-transit
  selectedPaymentStatus = signal<string>('');
  searchQuery = signal<string>('');
  
  // Pagination
  currentPage = signal(1);
  totalPages = signal(1);
  totalOrders = signal(0);
  itemsPerPage = 20;

  // Stats
  stats = signal<any>(null);

  // Selected orders for bulk actions
  selectedOrders = signal<Set<string>>(new Set());

  ngOnInit(): void {
    this.loadOrders();
    this.loadStats();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.error.set(null);

    const params = {
      page: this.currentPage(),
      limit: this.itemsPerPage,
      status: this.selectedStatus() || undefined,
      paymentStatus: this.selectedPaymentStatus() || undefined,
      search: this.searchQuery() || undefined,
      sort: '-updatedAt'
    };

    this.trackingService.getOrders(params).subscribe({
      next: (response: OrderListResponse) => {
        this.orders.set(response.data || []);
        this.totalPages.set(response.meta?.pages || 1);
        this.totalOrders.set(response.meta?.total || 0);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load orders');
        this.loading.set(false);
      }
    });
  }

  loadStats(): void {
    this.trackingService.getOrderStats().subscribe({
      next: (stats) => {
        this.stats.set(stats);
      },
      error: () => {
        // Set default stats if endpoint doesn't exist
        this.stats.set({
          pending: 0,
          confirmed: 0,
          packed: 0,
          shipped: 0,
          delivered: 0,
          cancelled: 0,
          returned: 0,
          inTransit: 0
        });
      }
    });
  }

  onStatusChange(status: string): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
    this.loadOrders();
  }

  onPaymentStatusChange(status: string): void {
    this.selectedPaymentStatus.set(status);
    this.currentPage.set(1);
    this.loadOrders();
  }

  onSearch(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1);
    this.loadOrders();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadOrders();
  }

  toggleOrderSelection(orderId: string): void {
    const selected = new Set(this.selectedOrders());
    if (selected.has(orderId)) {
      selected.delete(orderId);
    } else {
      selected.add(orderId);
    }
    this.selectedOrders.set(selected);
  }

  bulkUpdateStatus(status: string): void {
    const orderIds = Array.from(this.selectedOrders());
    if (orderIds.length === 0) return;

    this.trackingService.bulkUpdateStatus(orderIds, status).subscribe({
      next: () => {
        this.selectedOrders.set(new Set());
        this.loadOrders();
        this.loadStats();
      },
      error: () => {
        alert('Failed to update orders');
      }
    });
  }

  getStatusBadgeColor(status: string): 'success' | 'warning' | 'error' {
    const statusMap: Record<string, 'success' | 'warning' | 'error'> = {
      'delivered': 'success',
      'shipped': 'success',
      'out_for_delivery': 'success',
      'confirmed': 'success',
      'packed': 'warning',
      'pending': 'warning',
      'cancelled': 'error',
      'returned': 'error'
    };
    return statusMap[status?.toLowerCase()] || 'warning';
  }

  getPaymentBadgeColor(status: string): 'success' | 'warning' | 'error' {
    const statusMap: Record<string, 'success' | 'warning' | 'error'> = {
      'paid': 'success',
      'pending': 'warning',
      'failed': 'error',
      'refunded': 'error',
      'partially_refunded': 'warning'
    };
    return statusMap[status?.toLowerCase()] || 'warning';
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

  getUserName(userId: any): string {
    if (!userId) return 'N/A';
    if (typeof userId === 'string') return userId;
    return userId.firstName && userId.lastName 
      ? `${userId.firstName} ${userId.lastName}` 
      : userId.email || userId.username || 'Unknown';
  }
}
