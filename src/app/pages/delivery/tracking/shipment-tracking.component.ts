import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DeliveryService } from '../../../core/services/delivery.service';
import { TrackOrderResponse, TrackShipmentResponse, TrackingActivity } from '../../../core/models/delivery.model';

@Component({
  selector: 'app-shipment-tracking',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './shipment-tracking.component.html',
})
export class ShipmentTrackingComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private deliveryService = inject(DeliveryService);

  // State
  loading = signal(false);
  error = signal<string | null>(null);
  trackingData = signal<TrackOrderResponse | null>(null);

  // Search
  searchQuery = signal('');
  searchType = signal<'orderId' | 'awb' | 'shipmentId'>('orderId');

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('orderId');
    if (orderId) {
      this.searchQuery.set(orderId);
      this.searchType.set('orderId');
      this.trackShipment();
    }
  }

  trackShipment(): void {
    const query = this.searchQuery().trim();
    if (!query) {
      this.error.set('Please enter a valid tracking number');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.trackingData.set(null);

    const type = this.searchType();

    if (type === 'awb') {
      this.deliveryService.trackByAwb(query).subscribe({
        next: (response: TrackShipmentResponse) => {
          this.loading.set(false);
          if (response) {
            // Convert TrackShipmentResponse to TrackOrderResponse format
            this.trackingData.set({
              success: true,
              orderId: response.orderId || query,
              currentStatus: response.currentStatus,
              awbCode: response.awbCode,
              courierName: response.courierName,
              expectedDelivery: response.expectedDelivery,
              orderStatus: response.currentStatus,
              paymentStatus: '',
              timeline: response.trackingHistory?.map((h: TrackingActivity) => ({
                status: h.status,
                timestamp: h.date,
                completed: true,
                location: h.location,
                remarks: h.remarks
              })) || [],
              items: []
            });
          } else {
            this.error.set('No tracking data found');
          }
        },
        error: (err: any) => {
          this.loading.set(false);
          this.error.set(err.error?.message || 'Failed to load tracking data');
        }
      });
    } else if (type === 'shipmentId') {
      this.deliveryService.trackByShipmentId(query).subscribe({
        next: (response: TrackShipmentResponse) => {
          this.loading.set(false);
          if (response) {
            this.trackingData.set({
              success: true,
              orderId: response.orderId || query,
              currentStatus: response.currentStatus,
              awbCode: response.awbCode,
              courierName: response.courierName,
              expectedDelivery: response.expectedDelivery,
              orderStatus: response.currentStatus,
              paymentStatus: '',
              timeline: response.trackingHistory?.map((h: TrackingActivity) => ({
                status: h.status,
                timestamp: h.date,
                completed: true,
                location: h.location,
                remarks: h.remarks
              })) || [],
              items: []
            });
          } else {
            this.error.set('No tracking data found');
          }
        },
        error: (err: any) => {
          this.loading.set(false);
          this.error.set(err.error?.message || 'Failed to load tracking data');
        }
      });
    } else {
      // Default: Track by order ID
      this.deliveryService.trackByOrderId(query).subscribe({
        next: (response: TrackOrderResponse) => {
          this.loading.set(false);
          if (response) {
            this.trackingData.set(response);
          } else {
            this.error.set('No tracking data found');
          }
        },
        error: (err: any) => {
          this.loading.set(false);
          this.error.set(err.error?.message || 'Failed to load tracking data');
        }
      });
    }
  }

  getStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      'Booked': 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      'Picked Up': 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
      'In Transit': 'M8 17h12a2 2 0 002-2v-7a2 2 0 00-2-2H8v11zm0 0H6a2 2 0 01-2-2V9a2 2 0 012-2h2v10z',
      'Out for Delivery': 'M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0',
      'Delivered': 'M5 13l4 4L19 7',
      'Cancelled': 'M6 18L18 6M6 6l12 12',
      'RTO Initiated': 'M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6',
      'RTO Delivered': 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
    };
    return icons[status] || 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
  }

  getStatusColors(): { bg: string; text: string; border: string } {
    const data = this.trackingData();
    if (!data) return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' };
    const colors = this.deliveryService.getStatusColor(data.currentStatus);
    return { ...colors, border: 'border-gray-300' };
  }

  formatDate(dateStr: string | undefined): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatStatus(status: string): string {
    return this.deliveryService.formatStatus(status);
  }
}
