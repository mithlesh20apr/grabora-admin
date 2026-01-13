import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { EcommerceMetricsComponent } from '../../../shared/components/ecommerce/ecommerce-metrics/ecommerce-metrics.component';
import { RecentOrdersComponent } from '../../../shared/components/ecommerce/recent-orders/recent-orders.component';
import { SalesChartComponent } from '../../../shared/components/charts/sales-chart/sales-chart.component';
import { DashboardService, DashboardSummary, TopProduct } from '../../../core/services/dashboard.service';
import { NotificationService, NotificationType } from '../../../core/services/notification.service';
import { Question } from '../../../core/models/question.model';

@Component({
  selector: 'app-ecommerce',
  imports: [
    CommonModule,
    RouterModule,
    EcommerceMetricsComponent,
    RecentOrdersComponent,
    SalesChartComponent,
  ],
  templateUrl: './ecommerce.component.html',
})
export class EcommerceComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private notificationService = inject(NotificationService);
  
  dashboardSummary = signal<DashboardSummary | null>(null);
  topProducts = signal<TopProduct[]>([]);
  recentOrders = signal<any[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  // Notification signals from service
  pendingQuestions = this.notificationService.pendingQuestions;
  newOrders = this.notificationService.newOrders;
  pendingRefunds = this.notificationService.pendingRefunds;
  newUsers = this.notificationService.newUsers;
  lowInventoryItems = this.notificationService.lowInventoryItems;
  notificationSummary = this.notificationService.summary;

  ngOnInit(): void {
    this.loadDashboardData();
    // Fetch all notifications
    this.notificationService.fetchAllNotifications();
  }

  loadDashboardData(): void {
    this.loading.set(true);
    this.error.set(null);

    // Load dashboard summary
    this.dashboardService.getDashboardSummary().subscribe({
      next: (summary) => {
        this.dashboardSummary.set(summary);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load dashboard data');
        this.loading.set(false);
      }
    });

    // Load top products
    this.dashboardService.getTopProducts().subscribe({
      next: (products) => {
        this.topProducts.set(products || []);
      },
      error: () => {
        // Silently handle error
      }
    });

    // Load recent orders
    this.dashboardService.getRecentOrders(10).subscribe({
      next: (orders) => {
        this.recentOrders.set(orders || []);
      },
      error: () => {
        // Silently handle error
      }
    });
  }

  // Helper methods for questions widget
  getUserName(question: Question): string {
    return this.notificationService.getUserName(question);
  }

  getProductName(question: Question): string {
    return this.notificationService.getProductName(question);
  }

  getRelativeTime(date: Date | string): string {
    return this.notificationService.getRelativeTime(date);
  }

  getUserAvatar(question: Question): string | null {
    if (typeof question.userId === 'object' && question.userId?.avatar) {
      return question.userId.avatar;
    }
    return null;
  }

  getInitials(question: Question): string {
    const name = this.getUserName(question);
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  // Helper methods for user widget
  getUserDisplayName(user: any): string {
    return this.notificationService.getUserDisplayName(user);
  }

  getUserEmail(user: any): string {
    return user?.email || 'No email';
  }

  getAvatarForUser(user: any): string | null {
    return user?.avatar || null;
  }

  getInitialsForUser(user: any): string {
    const name = this.getUserDisplayName(user);
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  // Helper methods for order widget
  getOrderNumber(order: any): string {
    return order?.orderNumber || order?._id?.slice(-6) || 'N/A';
  }

  getOrderTotal(order: any): string {
    const amount = order?.totalAmount || order?.total || 0;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  getOrderCustomer(order: any): string {
    if (typeof order?.userId === 'object' && order.userId) {
      return this.notificationService.getUserDisplayName(order.userId);
    }
    return 'Guest';
  }

  getOrderStatus(order: any): string {
    return order?.status || 'pending';
  }

  // Helper methods for refund widget
  getRefundAmount(refund: any): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(refund?.amount || 0);
  }

  getRefundReason(refund: any): string {
    return refund?.reason || 'No reason provided';
  }

  // Helper methods for inventory widget
  getProductNameFromInventory(item: any): string {
    // Try various fields where product name might be stored
    if (item?.product?.title) return item.product.title;
    if (item?.product?.name) return item.product.name;
    if (item?.productName) return item.productName;
    if (item?.title) return item.title;
    if (item?.name) return item.name;
    // If no name, show SKU with label
    if (item?.sku) return `SKU: ${item.sku}`;
    if (item?.product?.sku) return `SKU: ${item.product.sku}`;
    return 'Product';
  }

  getInventoryQuantity(item: any): number {
    return item?.quantity ?? item?.stock ?? item?.availableStock ?? 0;
  }

  getInventorySku(item: any): string {
    return item?.sku || item?.product?.sku || '';
  }

  getInventoryStatus(item: any): 'critical' | 'low' | 'warning' {
    const qty = this.getInventoryQuantity(item);
    if (qty === 0) return 'critical';
    if (qty <= 5) return 'low';
    return 'warning';
  }
}
