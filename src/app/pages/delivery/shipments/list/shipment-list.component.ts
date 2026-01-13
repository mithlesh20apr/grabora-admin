import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DeliveryService } from '../../../../core/services/delivery.service';
import { Shipment, ShipmentStatus } from '../../../../core/models/delivery.model';

@Component({
  selector: 'app-shipment-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './shipment-list.component.html'
})
export class ShipmentListComponent implements OnInit {
  private deliveryService = inject(DeliveryService);

  // Make Math available in template
  Math = Math;

  // Data
  shipments = signal<Shipment[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  // Pagination
  currentPage = signal(1);
  totalPages = signal(1);
  totalItems = signal(0);
  itemsPerPage = 20;

  // Filters
  searchQuery = signal('');
  statusFilter = signal<string>('');

  // Action states
  processingAction = signal<string | null>(null);
  actionError = signal<string | null>(null);
  actionSuccess = signal<string | null>(null);

  // Modal states
  showCreateModal = signal(false);
  showAssignCourierModal = signal(false);
  selectedShipment = signal<Shipment | null>(null);
  newOrderId = signal('');

  // Status options for filter
  statusOptions: { value: string; label: string }[] = [
    { value: '', label: 'All Status' },
    { value: 'NEW', label: 'New' },
    { value: 'READY_TO_SHIP', label: 'Ready to Ship' },
    { value: 'PICKED_UP', label: 'Picked Up' },
    { value: 'IN_TRANSIT', label: 'In Transit' },
    { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
    { value: 'DELIVERED', label: 'Delivered' },
    { value: 'CANCELLED', label: 'Cancelled' },
    { value: 'RTO_INITIATED', label: 'RTO Initiated' },
    { value: 'RTO_DELIVERED', label: 'RTO Delivered' }
  ];

  ngOnInit(): void {
    this.loadShipments();
  }

  loadShipments(): void {
    this.loading.set(true);
    this.error.set(null);

    this.deliveryService.getShipments({
      page: this.currentPage(),
      limit: this.itemsPerPage,
      status: this.statusFilter() || undefined,
      search: this.searchQuery() || undefined
    }).subscribe({
      next: (response) => {
        this.shipments.set(response.shipments);
        this.totalPages.set(response.pagination?.pages || 1);
        this.totalItems.set(response.pagination?.total || response.shipments.length);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load shipments');
        this.loading.set(false);
      }
    });
  }

  // Filter handlers
  onSearch(): void {
    this.currentPage.set(1);
    this.loadShipments();
  }

  onStatusChange(status: string): void {
    this.statusFilter.set(status);
    this.currentPage.set(1);
    this.loadShipments();
  }

  // Pagination
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadShipments();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const total = this.totalPages();
    const current = this.currentPage();
    
    let start = Math.max(1, current - 2);
    let end = Math.min(total, current + 2);
    
    if (end - start < 4) {
      if (start === 1) {
        end = Math.min(5, total);
      } else {
        start = Math.max(1, total - 4);
      }
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Actions
  createShipment(): void {
    if (!this.newOrderId()) return;

    this.processingAction.set('create');
    this.actionError.set(null);

    this.deliveryService.createShipment({ orderId: this.newOrderId() }).subscribe({
      next: (response) => {
        this.actionSuccess.set(`Shipment created successfully! Shipment ID: ${response.shipmentId}`);
        this.showCreateModal.set(false);
        this.newOrderId.set('');
        this.loadShipments();
        this.processingAction.set(null);
        setTimeout(() => this.actionSuccess.set(null), 5000);
      },
      error: (err) => {
        this.actionError.set(err.error?.message || 'Failed to create shipment');
        this.processingAction.set(null);
      }
    });
  }

  requestPickup(shipment: Shipment): void {
    if (!shipment.shipmentId) return;

    this.processingAction.set(`pickup-${shipment.orderId}`);
    this.actionError.set(null);

    this.deliveryService.requestPickup({ shipmentId: shipment.shipmentId }).subscribe({
      next: () => {
        this.actionSuccess.set('Pickup requested successfully!');
        this.loadShipments();
        this.processingAction.set(null);
        setTimeout(() => this.actionSuccess.set(null), 5000);
      },
      error: (err) => {
        this.actionError.set(err.error?.message || 'Failed to request pickup');
        this.processingAction.set(null);
      }
    });
  }

  generateLabel(shipment: Shipment): void {
    if (!shipment.shipmentId) return;

    this.processingAction.set(`label-${shipment.orderId}`);
    this.actionError.set(null);

    this.deliveryService.generateLabel({ shipmentId: shipment.shipmentId }).subscribe({
      next: (response) => {
        if (response.labelUrl) {
          window.open(response.labelUrl, '_blank');
        }
        this.actionSuccess.set('Label generated successfully!');
        this.loadShipments();
        this.processingAction.set(null);
        setTimeout(() => this.actionSuccess.set(null), 5000);
      },
      error: (err) => {
        this.actionError.set(err.error?.message || 'Failed to generate label');
        this.processingAction.set(null);
      }
    });
  }

  generateInvoice(shipment: Shipment): void {
    if (!shipment.shiprocketOrderId) return;

    this.processingAction.set(`invoice-${shipment.orderId}`);
    this.actionError.set(null);

    this.deliveryService.generateInvoice({ shiprocketOrderId: shipment.shiprocketOrderId }).subscribe({
      next: (response) => {
        if (response.invoiceUrl) {
          window.open(response.invoiceUrl, '_blank');
        }
        this.actionSuccess.set('Invoice generated successfully!');
        this.processingAction.set(null);
        setTimeout(() => this.actionSuccess.set(null), 5000);
      },
      error: (err) => {
        this.actionError.set(err.error?.message || 'Failed to generate invoice');
        this.processingAction.set(null);
      }
    });
  }

  cancelShipment(shipment: Shipment): void {
    if (!shipment.shiprocketOrderId && !shipment.shipmentId) {
      this.actionError.set('Cannot cancel: No shipment ID available');
      return;
    }
    if (!confirm('Are you sure you want to cancel this shipment?')) return;

    this.processingAction.set(`cancel-${shipment.orderId}`);
    this.actionError.set(null);

    const request: any = {};
    if (shipment.shiprocketOrderId) {
      request.shiprocketOrderId = shipment.shiprocketOrderId;
    } else if (shipment.shipmentId) {
      request.shipmentId = shipment.shipmentId;
    }

    this.deliveryService.cancelShipment(request).subscribe({
      next: () => {
        this.actionSuccess.set('Shipment cancelled successfully!');
        this.loadShipments();
        this.processingAction.set(null);
        setTimeout(() => this.actionSuccess.set(null), 5000);
      },
      error: (err) => {
        this.actionError.set(err.error?.message || 'Failed to cancel shipment');
        this.processingAction.set(null);
      }
    });
  }

  // Helpers
  getStatusColor(status: string): { bg: string; text: string } {
    return this.deliveryService.getStatusColor(status);
  }

  formatStatus(status: string): string {
    return this.deliveryService.formatStatus(status);
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  isProcessing(action: string): boolean {
    return this.processingAction() === action;
  }

  canRequestPickup(shipment: Shipment): boolean {
    return shipment.status === 'NEW' || shipment.status === 'READY_TO_SHIP';
  }

  canGenerateLabel(shipment: Shipment): boolean {
    return !!shipment.awbCode && !shipment.labelUrl;
  }

  canCancel(shipment: Shipment): boolean {
    // Must have shiprocketOrderId or shipmentId to cancel
    const hasId = !!shipment.shiprocketOrderId || !!shipment.shipmentId;
    return hasId && 
           shipment.status !== 'DELIVERED' && 
           shipment.status !== 'CANCELLED' && 
           shipment.status !== 'RTO_DELIVERED';
  }
}
