import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrderTrackingService, OrderTracking, StatusHistory } from '../../../../../core/services/order-tracking.service';
import { BadgeComponent } from '../../../ui/badge/badge.component';

@Component({
  selector: 'app-tracking-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, BadgeComponent],
  templateUrl: './tracking-detail.component.html'
})
export class TrackingDetailComponent implements OnInit {
  private trackingService = inject(OrderTrackingService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  order = signal<OrderTracking | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  // Status update form
  showStatusForm = signal(false);
  newStatus = signal('');
  statusNote = signal('');
  statusLocation = signal('');

  // Tracking form
  showTrackingForm = signal(false);
  trackingNumber = signal('');
  carrier = signal('');
  estimatedDelivery = signal('');

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (orderId) {
      this.loadOrderDetails(orderId);
    }
  }

  loadOrderDetails(orderId: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.trackingService.getOrderById(orderId).subscribe({
      next: (order) => {
        this.order.set(order);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load order details');
        this.loading.set(false);
      }
    });
  }

  updateOrderStatus(): void {
    const order = this.order();
    if (!order || !this.newStatus()) return;

    const updateData = {
      status: this.newStatus(),
      note: this.statusNote() || undefined,
      location: this.statusLocation() || undefined
    };

    this.trackingService.updateOrderStatus(order._id || order.orderId, updateData).subscribe({
      next: (updatedOrder) => {
        this.order.set(updatedOrder);
        this.showStatusForm.set(false);
        this.resetStatusForm();
      },
      error: () => {
        alert('Failed to update status');
      }
    });
  }

  addTrackingInfo(): void {
    const order = this.order();
    if (!order || !this.trackingNumber() || !this.carrier()) return;

    const trackingData = {
      trackingNumber: this.trackingNumber(),
      carrier: this.carrier(),
      estimatedDelivery: this.estimatedDelivery() || undefined
    };

    this.trackingService.addTrackingInfo(order._id || order.orderId, trackingData).subscribe({
      next: (updatedOrder) => {
        this.order.set(updatedOrder);
        this.showTrackingForm.set(false);
        this.resetTrackingForm();
      },
      error: () => {
        alert('Failed to add tracking information');
      }
    });
  }

  resetStatusForm(): void {
    this.newStatus.set('');
    this.statusNote.set('');
    this.statusLocation.set('');
  }

  resetTrackingForm(): void {
    this.trackingNumber.set('');
    this.carrier.set('');
    this.estimatedDelivery.set('');
  }

  getStatusBadgeColor(status: string): 'success' | 'warning' | 'error' {
    const statusMap: Record<string, 'success' | 'warning' | 'error'> = {
      'delivered': 'success',
      'shipped': 'success',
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDateShort(date: any): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getUserName(userId: any): string {
    if (!userId) {
      // Fallback to address name if userId is not available
      const address = this.getAddress();
      return address?.name || 'N/A';
    }
    if (typeof userId === 'string') {
      // If userId is just an ID string, use address name
      const address = this.getAddress();
      return address?.name || userId;
    }
    return userId.firstName && userId.lastName 
      ? `${userId.firstName} ${userId.lastName}` 
      : userId.email || userId.username || 'Unknown';
  }

  getUserEmail(userId: any): string {
    if (!userId) return 'Not available';
    if (typeof userId === 'string') return 'Not available (Customer ID: ' + userId.substring(0, 8) + '...)';
    return userId.email || 'Not available';
  }

  getUserPhone(userId: any): string {
    if (!userId) {
      // Fallback to address phone if userId is not available
      const address = this.getAddress();
      return address?.phone || 'N/A';
    }
    if (typeof userId === 'string') {
      // If userId is just an ID string, use address phone
      const address = this.getAddress();
      return address?.phone || 'N/A';
    }
    return userId.phone || 'N/A';
  }

  getProductName(productId: any): string {
    if (!productId) return 'N/A';
    if (typeof productId === 'string') return productId;
    return productId.name || productId.title || 'N/A';
  }

  getProductImage(productId: any): string {
    if (!productId || typeof productId === 'string') return '/images/placeholder.jpg';
    return productId.images?.[0] || productId.image || '/images/placeholder.jpg';
  }

  getAddress(): any {
    const order = this.order();
    if (!order) return null;
    return order.address || order.shippingAddress;
  }

  getItemQuantity(item: any): number {
    return item.qty || item.quantity || 0;
  }

  getItemPrice(item: any): number {
    return item.unitPrice || item.price || 0;
  }

  getItemTotal(item: any): number {
    return item.totalPrice || (this.getItemPrice(item) * this.getItemQuantity(item));
  }

  getItemName(item: any): string {
    if (item.title) return item.title;
    if (item.name) return item.name;
    return this.getProductName(item.productId);
  }

  hasDiscount(): boolean {
    const order = this.order();
    return order?.discount !== undefined && order.discount > 0;
  }

  getDiscount(): number {
    return this.order()?.discount || 0;
  }

  getPaymentProvider(): string {
    return this.order()?.paymentProvider?.provider?.toUpperCase() || 'N/A';
  }

  getProviderOrderId(): string | null {
    return this.order()?.paymentProvider?.providerOrderId || null;
  }

  getProviderPaymentId(): string | null {
    return this.order()?.paymentProvider?.providerPaymentId || null;
  }

  goBack(): void {
    this.router.navigate(['/dashboard/orders/tracking']);
  }
}
