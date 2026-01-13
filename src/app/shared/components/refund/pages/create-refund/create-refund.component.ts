import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RefundService, CreateRefundRequest } from '../../../../../core/services/refund.service';
import { OrderTrackingService, OrderTracking } from '../../../../../core/services/order-tracking.service';
import { debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'app-create-refund',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './create-refund.component.html'
})
export class CreateRefundComponent implements OnInit {
  private refundService = inject(RefundService);
  private orderService = inject(OrderTrackingService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Form fields
  orderId = signal('');
  amount = signal<number>(0);
  refundType = signal<'full' | 'partial'>('full');
  reason = signal('');
  currency = signal('INR');

  // Order search
  searchQuery = signal('');
  searchResults = signal<OrderTracking[]>([]);
  selectedOrder = signal<OrderTracking | null>(null);
  showDropdown = signal(false);
  searchLoading = signal(false);
  private searchSubject = new Subject<string>();

  // UI state
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

  ngOnInit(): void {
    // Pre-fill order ID from query params if provided
    const orderIdParam = this.route.snapshot.queryParamMap.get('orderId');
    if (orderIdParam) {
      this.orderId.set(orderIdParam);
      this.searchQuery.set(orderIdParam);
      this.searchOrder(orderIdParam);
    }

    // Setup search debounce
    this.searchSubject.pipe(debounceTime(300)).subscribe(query => {
      if (query.trim().length > 0) {
        this.searchOrder(query);
      } else {
        this.searchResults.set([]);
        this.showDropdown.set(false);
      }
    });
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
    this.searchSubject.next(value);
    this.showDropdown.set(true);
  }

  searchOrder(query: string): void {
    this.searchLoading.set(true);
    this.orderService.getOrders({ search: query, limit: 10 }).subscribe({
      next: (response) => {
        this.searchResults.set(response.data);
        this.searchLoading.set(false);
        this.showDropdown.set(response.data.length > 0);
      },
      error: () => {
        this.searchLoading.set(false);
        this.searchResults.set([]);
      }
    });
  }

  selectOrder(order: OrderTracking): void {
    this.selectedOrder.set(order);
    this.orderId.set(order.orderId);
    this.searchQuery.set(order.orderId);
    this.amount.set(order.totalAmount);
    this.currency.set(order.currency);
    this.showDropdown.set(false);
  }

  clearSelection(): void {
    this.selectedOrder.set(null);
    this.orderId.set('');
    this.searchQuery.set('');
    this.amount.set(0);
    this.searchResults.set([]);
  }

  formatCurrency(amount: number, currency: string = 'INR'): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }

  getAddress(order: OrderTracking): any {
    return order.address || order.shippingAddress;
  }

  onSubmit(): void {
    // Validation
    if (!this.orderId().trim()) {
      this.error.set('Order ID is required');
      return;
    }

    if (this.amount() <= 0) {
      this.error.set('Amount must be greater than 0');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const refundData: CreateRefundRequest = {
      orderId: this.orderId(),
      amount: this.amount(),
      type: this.refundType(),
      reason: this.reason() || undefined,
      currency: this.currency()
    };

    this.refundService.createRefund(refundData).subscribe({
      next: (refund) => {
        this.success.set(true);
        this.loading.set(false);
        
        // Redirect to refund detail page after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/dashboard/refunds', refund._id]);
        }, 2000);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to create refund. Please try again.');
        this.loading.set(false);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard/refunds']);
  }

  onTypeChange(): void {
    // Reset amount when switching between full and partial
    if (this.refundType() === 'full') {
      // Could fetch order amount here if needed
    }
  }
}
