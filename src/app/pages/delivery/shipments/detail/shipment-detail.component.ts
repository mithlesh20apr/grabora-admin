import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DeliveryService } from '../../../../core/services/delivery.service';
import { Shipment } from '../../../../core/models/delivery.model';

@Component({
  selector: 'app-shipment-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './shipment-detail.component.html',
})
export class ShipmentDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private deliveryService = inject(DeliveryService);

  // State
  loading = signal(true);
  error = signal<string | null>(null);
  shipment = signal<Shipment | null>(null);
  
  // Action states
  processingAction = signal<string | null>(null);
  actionSuccess = signal<string | null>(null);
  actionError = signal<string | null>(null);

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('orderId');
    if (orderId) {
      this.loadShipment(orderId);
    } else {
      this.error.set('Order ID is required');
      this.loading.set(false);
    }
  }

  loadShipment(orderId: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.deliveryService.getShipmentByOrderId(orderId).subscribe({
      next: (shipment) => {
        this.shipment.set(shipment);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to load shipment details');
        this.loading.set(false);
      }
    });
  }

  // Actions
  createShipment(): void {
    const shipment = this.shipment();
    if (!shipment) return;

    this.processingAction.set('create');
    this.actionError.set(null);

    this.deliveryService.createShipment({ orderId: shipment.orderId }).subscribe({
      next: (response) => {
        this.actionSuccess.set(`Shipment created! ID: ${response.shipmentId}`);
        this.loadShipment(shipment.orderId);
        this.processingAction.set(null);
        setTimeout(() => this.actionSuccess.set(null), 5000);
      },
      error: (err) => {
        this.actionError.set(err.error?.message || 'Failed to create shipment');
        this.processingAction.set(null);
      }
    });
  }

  requestPickup(): void {
    const shipment = this.shipment();
    if (!shipment?.shipmentId) return;

    this.processingAction.set('pickup');
    this.actionError.set(null);

    this.deliveryService.requestPickup({ shipmentId: shipment.shipmentId }).subscribe({
      next: () => {
        this.actionSuccess.set('Pickup requested successfully!');
        this.loadShipment(shipment.orderId);
        this.processingAction.set(null);
        setTimeout(() => this.actionSuccess.set(null), 5000);
      },
      error: (err) => {
        this.actionError.set(err.error?.message || 'Failed to request pickup');
        this.processingAction.set(null);
      }
    });
  }

  generateLabel(): void {
    const shipment = this.shipment();
    if (!shipment?.shipmentId) return;

    this.processingAction.set('label');
    this.actionError.set(null);

    this.deliveryService.generateLabel({ shipmentId: shipment.shipmentId }).subscribe({
      next: (response) => {
        if (response.labelUrl) {
          window.open(response.labelUrl, '_blank');
        }
        this.actionSuccess.set('Label generated successfully!');
        this.loadShipment(shipment.orderId);
        this.processingAction.set(null);
        setTimeout(() => this.actionSuccess.set(null), 5000);
      },
      error: (err) => {
        this.actionError.set(err.error?.message || 'Failed to generate label');
        this.processingAction.set(null);
      }
    });
  }

  generateInvoice(): void {
    const shipment = this.shipment();
    if (!shipment?.shiprocketOrderId) return;

    this.processingAction.set('invoice');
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

  cancelShipment(): void {
    const shipment = this.shipment();
    if (!shipment?.shiprocketOrderId && !shipment?.shipmentId) {
      this.actionError.set('Cannot cancel: No shipment ID available');
      return;
    }
    if (!confirm('Are you sure you want to cancel this shipment?')) return;

    this.processingAction.set('cancel');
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
        this.loadShipment(shipment.orderId);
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

  formatCurrency(amount: number | undefined): string {
    if (amount === undefined) return '-';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  }

  isProcessing(action: string): boolean {
    return this.processingAction() === action;
  }

  canCreateShipment(): boolean {
    const s = this.shipment();
    return !!s && !s.shipmentId;
  }

  canRequestPickup(): boolean {
    const s = this.shipment();
    return !!s?.shipmentId && (s.status === 'NEW' || s.status === 'READY_TO_SHIP');
  }

  canGenerateLabel(): boolean {
    const s = this.shipment();
    return !!s?.awbCode;
  }

  canCancel(): boolean {
    const s = this.shipment();
    // Must have shiprocketOrderId or shipmentId to cancel
    const hasId = !!s?.shiprocketOrderId || !!s?.shipmentId;
    return hasId && 
           s?.status !== 'DELIVERED' && 
           s?.status !== 'CANCELLED' && 
           s?.status !== 'RTO_DELIVERED';
  }
}
