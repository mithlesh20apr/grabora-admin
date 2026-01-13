import { Component, OnInit, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FormsModule } from '@angular/forms';
import { Order, OrderStatus, PaymentStatus, Fulfillment } from '../../../../../core/models/order.model';
import * as OrderActions from '../../../../../state/order/order.actions';
import * as OrderSelectors from '../../../../../state/order/order.selectors';

// Cancellation reasons
const CANCELLATION_REASONS = [
  'Customer requested',
  'Out of stock',
  'Fraudulent order',
  'Duplicate order',
  'Payment issue',
  'Delivery address issue',
  'Other'
];

// Carrier options
const CARRIER_OPTIONS = [
  'Delhivery',
  'BlueDart',
  'DTDC',
  'Ekart',
  'Shadowfax',
  'Xpressbees',
  'India Post',
  'Other'
];

@Component({
  selector: 'app-list-order',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListComponentOrder implements OnInit {
  orders$: Observable<Order[]>;
  loading$: Observable<boolean>;
  
  // Search and filter properties
  searchQuery = signal('');
  filterStatus = signal<OrderStatus | 'all'>('all');
  filterPaymentStatus = signal<PaymentStatus | 'all'>('all');
  dateFrom = signal('');
  dateTo = signal('');
  filteredOrders$!: Observable<Order[]>;
  
  // Pagination properties
  currentPage = signal(1);
  pageSize = signal(10);
  totalItems = signal(0);
  paginatedOrders$!: Observable<Order[]>;
  
  // Bulk selection
  selectedOrders = signal<Set<string>>(new Set());
  selectAll = signal(false);
  
  // Modals
  showCancelModal = signal(false);
  showStatusModal = signal(false);
  showShipModal = signal(false);
  
  // Modal data
  selectedOrderForAction = signal<Order | null>(null);
  cancellationReason = signal('Customer requested');
  cancellationNotes = signal('');
  newStatus = signal<OrderStatus>('confirmed');
  
  // Shipping/Fulfillment data
  fulfillmentData = signal<Partial<Fulfillment>>({
    awbCode: '',
    carrier: '',
    courierName: '',
    weight: 0
  });
  
  // Constants
  cancellationReasons = CANCELLATION_REASONS;
  carrierOptions = CARRIER_OPTIONS;
  
  // Expose Math for template
  Math = Math;

  // Status flow mapping
  statusFlow: Record<OrderStatus, OrderStatus | null> = {
    pending: 'confirmed',
    confirmed: 'packed',
    packed: 'shipped',
    shipped: 'out_for_delivery',
    out_for_delivery: 'delivered',
    delivered: null,
    cancelled: null,
    returned: null
  };

  constructor(
    private store: Store,
    private router: Router,
    private actions$: Actions
  ) {
    this.orders$ = this.store.select(OrderSelectors.selectAllOrders);
    this.loading$ = this.store.select(OrderSelectors.selectOrderLoading);
    
    // Listen for successful actions and reload orders
    this.actions$.pipe(
      ofType(
        OrderActions.cancelOrderSuccess, 
        OrderActions.deleteOrderSuccess,
        OrderActions.updateOrderSuccess
      )
    ).subscribe(() => {
      this.store.dispatch(OrderActions.loadOrders({ filters: {} }));
      this.closeAllModals();
    });
  }

  ngOnInit(): void {
    this.store.dispatch(OrderActions.loadOrders({ filters: {} }));
    this.setupFilteredOrders();
  }

  setupFilteredOrders(): void {
    this.filteredOrders$ = this.orders$.pipe(
      map(orders => {
        const filtered = this.filterOrders(orders);
        this.totalItems.set(filtered.length);
        return filtered;
      })
    );
    
    this.paginatedOrders$ = this.filteredOrders$.pipe(
      map(orders => this.paginateOrders(orders))
    );
  }

  filterOrders(orders: Order[]): Order[] {
    let filtered = [...orders];

    // Search filter
    const query = this.searchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(order =>
        order.orderId?.toLowerCase().includes(query) ||
        this.getUserDisplay(order.userId).toLowerCase().includes(query) ||
        order.items.some(item => 
          item.sku?.toLowerCase().includes(query) ||
          item.title?.toLowerCase().includes(query)
        )
      );
    }

    // Status filter
    if (this.filterStatus() !== 'all') {
      filtered = filtered.filter(order => order.status === this.filterStatus());
    }

    // Payment status filter
    if (this.filterPaymentStatus() !== 'all') {
      filtered = filtered.filter(order => order.paymentStatus === this.filterPaymentStatus());
    }

    // Date range filter
    const dateFrom = this.dateFrom();
    const dateTo = this.dateTo();
    if (dateFrom) {
      const fromDate = new Date(dateFrom);
      filtered = filtered.filter(order => 
        order.createdAt && new Date(order.createdAt) >= fromDate
      );
    }
    if (dateTo) {
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(order => 
        order.createdAt && new Date(order.createdAt) <= toDate
      );
    }

    return filtered;
  }

  onSearchChange(): void {
    this.currentPage.set(1);
    this.setupFilteredOrders();
  }

  onFilterChange(): void {
    this.currentPage.set(1);
    this.setupFilteredOrders();
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.filterStatus.set('all');
    this.filterPaymentStatus.set('all');
    this.dateFrom.set('');
    this.dateTo.set('');
    this.currentPage.set(1);
    this.setupFilteredOrders();
  }

  paginateOrders(orders: Order[]): Order[] {
    const startIndex = (this.currentPage() - 1) * this.pageSize();
    const endIndex = startIndex + this.pageSize();
    return orders.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.totalItems() / this.pageSize());
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage.set(page);
      this.setupFilteredOrders();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages) {
      this.currentPage.update(p => p + 1);
      this.setupFilteredOrders();
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
      this.setupFilteredOrders();
    }
  }

  changePageSize(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
    this.setupFilteredOrders();
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const total = this.totalPages;
    const current = this.currentPage();
    
    if (total <= 7) {
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      if (current <= 3) {
        pages.push(1, 2, 3, 4, -1, total);
      } else if (current >= total - 2) {
        pages.push(1, -1, total - 3, total - 2, total - 1, total);
      } else {
        pages.push(1, -1, current - 1, current, current + 1, -1, total);
      }
    }
    
    return pages;
  }

  getTotalItems(order: Order): number {
    return order.items.reduce((sum: number, item: any) => sum + item.qty, 0);
  }

  getUserDisplay(userId: string | { _id: string; name?: string; email?: string; [key: string]: any }): string {
    if (typeof userId === 'string') {
      return userId;
    }
    // userId is a populated user object
    return userId?.name || userId?.email || userId?._id || 'N/A';
  }

  // ============== Selection Methods ==============
  
  toggleSelectAll(orders: Order[]): void {
    if (this.selectAll()) {
      this.selectedOrders.set(new Set());
      this.selectAll.set(false);
    } else {
      const allIds = new Set(orders.map(o => o.orderId));
      this.selectedOrders.set(allIds);
      this.selectAll.set(true);
    }
  }

  toggleOrderSelection(orderId: string): void {
    const current = new Set(this.selectedOrders());
    if (current.has(orderId)) {
      current.delete(orderId);
    } else {
      current.add(orderId);
    }
    this.selectedOrders.set(current);
  }

  isSelected(orderId: string): boolean {
    return this.selectedOrders().has(orderId);
  }

  getSelectedCount(): number {
    return this.selectedOrders().size;
  }

  clearSelection(): void {
    this.selectedOrders.set(new Set());
    this.selectAll.set(false);
  }

  // ============== Display Helper Methods ==============

  getOrderStatusIcon(status: OrderStatus): string {
    const icons: Record<OrderStatus, string> = {
      pending: '⏳',
      confirmed: '✓',
      packed: '📦',
      shipped: '🚚',
      out_for_delivery: '🏍️',
      delivered: '✓✓',
      cancelled: '✗',
      returned: '↩️'
    };
    return icons[status] || '';
  }

  getOrderStatusClass(status: OrderStatus): string {
    const statusClasses: Record<OrderStatus, string> = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
      confirmed: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
      packed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
      shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
      out_for_delivery: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
      delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
      cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
      returned: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    };
    return statusClasses[status] || '';
  }

  getPaymentStatusClass(status: PaymentStatus): string {
    const statusClasses: Record<PaymentStatus, string> = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
      paid: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
      failed: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
      refunded: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      partially_refunded: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
    };
    return statusClasses[status] || '';
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  }

  // ============== Action Availability Methods ==============

  canUpdateStatus(status: OrderStatus): boolean {
    return ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery'].includes(status);
  }

  canCancel(status: OrderStatus): boolean {
    return ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery'].includes(status);
  }

  canMarkReturned(status: OrderStatus): boolean {
    return status === 'delivered';
  }

  getNextStatus(status: OrderStatus): OrderStatus | null {
    return this.statusFlow[status];
  }

  getNextStatusLabel(status: OrderStatus): string {
    const nextStatus = this.getNextStatus(status);
    if (!nextStatus) return '';
    
    const labels: Record<OrderStatus, string> = {
      pending: 'Pending',
      confirmed: 'Confirm',
      packed: 'Pack',
      shipped: 'Ship',
      out_for_delivery: 'Out for Delivery',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      returned: 'Returned'
    };
    return labels[nextStatus] || nextStatus;
  }

  viewOrder(id: string | undefined): void {
    if (id) {
      this.router.navigate(['/dashboard/orders/detail', id]);
    }
  }

  // ============== Status Update Methods ==============

  openStatusModal(order: Order): void {
    const nextStatus = this.getNextStatus(order.status);
    if (!nextStatus) return;
    
    this.selectedOrderForAction.set(order);
    this.newStatus.set(nextStatus);
    
    // If shipping, open ship modal instead
    if (nextStatus === 'shipped') {
      this.fulfillmentData.set({
        awbCode: '',
        carrier: '',
        courierName: '',
        weight: 0
      });
      this.showShipModal.set(true);
    } else {
      this.showStatusModal.set(true);
    }
  }

  confirmStatusUpdate(): void {
    const order = this.selectedOrderForAction();
    if (!order) return;

    this.store.dispatch(OrderActions.updateOrder({
      id: order.orderId,
      orderData: { status: this.newStatus() }
    }));
  }

  confirmShipOrder(): void {
    const order = this.selectedOrderForAction();
    const fulfillment = this.fulfillmentData();
    
    if (!order) return;
    if (!fulfillment.awbCode || !fulfillment.carrier) {
      alert('AWB Code and Carrier are required for shipping');
      return;
    }

    this.store.dispatch(OrderActions.updateOrder({
      id: order.orderId,
      orderData: { 
        status: 'shipped',
        fulfillment: {
          ...order.fulfillment,
          awbCode: fulfillment.awbCode,
          carrier: fulfillment.carrier,
          courierName: fulfillment.courierName || fulfillment.carrier,
          weight: fulfillment.weight
        }
      }
    }));
  }

  // ============== Cancel Methods ==============

  openCancelModal(order: Order): void {
    this.selectedOrderForAction.set(order);
    this.cancellationReason.set('Customer requested');
    this.cancellationNotes.set('');
    this.showCancelModal.set(true);
  }

  confirmCancelOrder(): void {
    const order = this.selectedOrderForAction();
    if (!order) return;

    // First update order with cancellation details, then cancel
    // This ensures cancellation reason and notes are stored
    this.store.dispatch(OrderActions.updateOrder({
      id: order.orderId,
      orderData: { 
        status: 'cancelled',
        cancellation: {
          cancelledAt: new Date().toISOString(),
          reason: this.cancellationReason(),
          cancelledBy: 'admin' // Could be dynamic based on logged-in user
        },
        notes: this.cancellationNotes() ? 
          `${order.notes ? order.notes + '\n' : ''}Cancellation: ${this.cancellationNotes()}` : 
          order.notes
      }
    }));
  }

  // ============== Delete Methods ==============

  deleteOrder(id: string | undefined): void {
    if (id && confirm('Are you sure you want to permanently delete this order? This action cannot be undone.')) {
      this.store.dispatch(OrderActions.deleteOrder({ id }));
    }
  }

  // ============== Mark Returned ==============

  markReturned(order: Order): void {
    if (confirm('Are you sure you want to mark this order as returned? Inventory will be restored.')) {
      this.store.dispatch(OrderActions.updateOrder({
        id: order.orderId,
        orderData: { status: 'returned' }
      }));
    }
  }

  // ============== Bulk Actions ==============

  bulkUpdateStatus(status: OrderStatus): void {
    const selectedIds = Array.from(this.selectedOrders());
    if (selectedIds.length === 0) {
      alert('Please select orders first');
      return;
    }

    if (!confirm(`Are you sure you want to update ${selectedIds.length} orders to "${status}"?`)) {
      return;
    }

    // Update each order
    selectedIds.forEach(id => {
      this.store.dispatch(OrderActions.updateOrder({
        id,
        orderData: { status }
      }));
    });

    this.clearSelection();
  }

  bulkCancel(): void {
    const selectedIds = Array.from(this.selectedOrders());
    if (selectedIds.length === 0) {
      alert('Please select orders first');
      return;
    }

    if (!confirm(`Are you sure you want to cancel ${selectedIds.length} orders?`)) {
      return;
    }

    selectedIds.forEach(id => {
      this.store.dispatch(OrderActions.cancelOrder({ id }));
    });

    this.clearSelection();
  }

  // ============== Modal Methods ==============

  closeAllModals(): void {
    this.showCancelModal.set(false);
    this.showStatusModal.set(false);
    this.showShipModal.set(false);
    this.selectedOrderForAction.set(null);
  }

  // ============== Quick Actions from Table ==============

  quickConfirm(order: Order): void {
    if (order.status !== 'pending') return;
    this.store.dispatch(OrderActions.updateOrder({
      id: order.orderId,
      orderData: { status: 'confirmed' }
    }));
  }

  quickPack(order: Order): void {
    if (order.status !== 'confirmed') return;
    this.store.dispatch(OrderActions.updateOrder({
      id: order.orderId,
      orderData: { status: 'packed' }
    }));
  }

  quickShip(order: Order): void {
    if (order.status !== 'packed') return;
    this.openStatusModal(order);
  }

  quickOutForDelivery(order: Order): void {
    if (order.status !== 'shipped') return;
    this.store.dispatch(OrderActions.updateOrder({
      id: order.orderId,
      orderData: { status: 'out_for_delivery' }
    }));
  }

  quickDeliver(order: Order): void {
    if (order.status !== 'out_for_delivery') return;
    this.store.dispatch(OrderActions.updateOrder({
      id: order.orderId,
      orderData: { 
        status: 'delivered',
        fulfillment: {
          ...order.fulfillment,
          deliveredAt: new Date().toISOString()
        }
      }
    }));
  }

  // ============== Fulfillment Data Helper Methods ==============

  updateAwbCode(value: string): void {
    this.fulfillmentData.update(data => ({ ...data, awbCode: value }));
  }

  updateCarrier(value: string): void {
    this.fulfillmentData.update(data => ({ ...data, carrier: value, courierName: value }));
  }

  updateCourierName(value: string): void {
    this.fulfillmentData.update(data => ({ ...data, courierName: value }));
  }

  updateWeight(value: number): void {
    this.fulfillmentData.update(data => ({ ...data, weight: value }));
  }
}
