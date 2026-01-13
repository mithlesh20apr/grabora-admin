import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { BadgeComponent } from '../../ui/badge/badge.component';

@Component({
  selector: 'app-recent-orders',
  imports: [
    CommonModule,
    RouterModule,
    BadgeComponent,
  ],
  templateUrl: './recent-orders.component.html'
})
export class RecentOrdersComponent {
  @Input() orders: any[] = [];

  getBadgeColor(status: string): 'success' | 'warning' | 'error' {
    const statusMap: Record<string, 'success' | 'warning' | 'error'> = {
      'delivered': 'success',
      'shipped': 'success',
      'confirmed': 'success',
      'packed': 'warning',
      'pending': 'warning',
      'cancelled': 'error',
      'returned': 'error',
      'failed': 'error'
    };
    return statusMap[status?.toLowerCase()] || 'warning';
  }

  getPaymentBadgeColor(status: string): 'success' | 'warning' | 'error' {
    const statusMap: Record<string, 'success' | 'warning' | 'error'> = {
      'paid': 'success',
      'pending': 'warning',
      'failed': 'error',
      'refunded': 'error'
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
      day: 'numeric'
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
