import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Shipment,
  CreateShipmentRequest,
  CreateShipmentResponse,
  AssignCourierRequest,
  AssignCourierResponse,
  RequestPickupRequest,
  GenerateLabelRequest,
  GenerateLabelResponse,
  GenerateInvoiceRequest,
  GenerateInvoiceResponse,
  CancelShipmentRequest,
  PickupLocation,
  TrackOrderResponse,
  TrackShipmentResponse,
  Pincode,
  PincodeRequest,
  BulkPincodeRequest,
  BulkPincodeResponse,
  PincodeListResponse,
  CourierOption,
  DeliveryApiResponse
} from '../models/delivery.model';

@Injectable({
  providedIn: 'root'
})
export class DeliveryService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}delivery`;

  // ==================== SHIPMENT MANAGEMENT ====================

  /**
   * Create a new shipment for an order
   */
  createShipment(request: CreateShipmentRequest): Observable<CreateShipmentResponse> {
    return this.http.post<DeliveryApiResponse<CreateShipmentResponse>>(`${this.apiUrl}/shipment`, request)
      .pipe(map(response => response.data));
  }

  /**
   * Assign courier to a shipment
   */
  assignCourier(request: AssignCourierRequest): Observable<AssignCourierResponse> {
    return this.http.post<DeliveryApiResponse<AssignCourierResponse>>(`${this.apiUrl}/assign-courier`, request)
      .pipe(map(response => response.data));
  }

  /**
   * Get available couriers for a shipment
   */
  getAvailableCouriers(shipmentId: string): Observable<CourierOption[]> {
    return this.http.get<DeliveryApiResponse<CourierOption[]>>(`${this.apiUrl}/couriers/${shipmentId}`)
      .pipe(map(response => response.data || []));
  }

  /**
   * Request pickup for a shipment
   */
  requestPickup(request: RequestPickupRequest): Observable<any> {
    return this.http.post<DeliveryApiResponse<any>>(`${this.apiUrl}/request-pickup`, request)
      .pipe(map(response => response.data));
  }

  /**
   * Generate shipping label
   */
  generateLabel(request: GenerateLabelRequest): Observable<GenerateLabelResponse> {
    return this.http.post<DeliveryApiResponse<GenerateLabelResponse>>(`${this.apiUrl}/label`, request)
      .pipe(map(response => response.data));
  }

  /**
   * Generate invoice
   */
  generateInvoice(request: GenerateInvoiceRequest): Observable<GenerateInvoiceResponse> {
    return this.http.post<DeliveryApiResponse<GenerateInvoiceResponse>>(`${this.apiUrl}/invoice`, request)
      .pipe(map(response => response.data));
  }

  /**
   * Cancel a shipment
   */
  cancelShipment(request: CancelShipmentRequest): Observable<any> {
    return this.http.post<DeliveryApiResponse<any>>(`${this.apiUrl}/cancel`, request)
      .pipe(map(response => response.data));
  }

  /**
   * Get all shipments with pagination
   */
  getShipments(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
    hasShipment?: boolean;
  }): Observable<{ shipments: Shipment[]; pagination: any }> {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', params.page.toString());
    if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.hasShipment !== undefined) {
      httpParams = httpParams.set('hasShipment', params.hasShipment.toString());
    }

    return this.http.get<any>(`${this.apiUrl}/shipments`, { params: httpParams })
      .pipe(map(response => ({
        shipments: response.data?.shipments || response.data || [],
        pagination: response.data?.pagination || response.meta || {}
      })));
  }

  /**
   * Get single shipment/order details by order ID
   */
  getShipmentByOrderId(orderId: string): Observable<Shipment> {
    return this.http.get<DeliveryApiResponse<Shipment>>(`${this.apiUrl}/shipment/${orderId}`)
      .pipe(map(response => response.data));
  }

  /**
   * Get orders needing shipment (no shipment created yet)
   */
  getOrdersNeedingShipment(params?: {
    page?: number;
    limit?: number;
  }): Observable<{ shipments: Shipment[]; pagination: any }> {
    return this.getShipments({ ...params, hasShipment: false });
  }

  /**
   * Get shipped orders (for tracking)
   */
  getShippedOrders(params?: {
    page?: number;
    limit?: number;
  }): Observable<{ shipments: Shipment[]; pagination: any }> {
    return this.getShipments({ ...params, status: 'shipped' });
  }

  // ==================== PICKUP LOCATIONS ====================

  /**
   * Get all pickup/warehouse locations
   */
  getPickupLocations(): Observable<PickupLocation[]> {
    return this.http.get<DeliveryApiResponse<PickupLocation[]>>(`${this.apiUrl}/pickup-locations`)
      .pipe(map(response => response.data || []));
  }

  // ==================== TRACKING ====================

  /**
   * Track shipment by shipment ID
   */
  trackByShipmentId(shipmentId: string): Observable<TrackShipmentResponse> {
    return this.http.get<DeliveryApiResponse<TrackShipmentResponse>>(`${this.apiUrl}/track/${shipmentId}`)
      .pipe(map(response => response.data));
  }

  /**
   * Track shipment by AWB code
   */
  trackByAwb(awbCode: string): Observable<TrackShipmentResponse> {
    return this.http.get<DeliveryApiResponse<TrackShipmentResponse>>(`${this.apiUrl}/track-awb/${awbCode}`)
      .pipe(map(response => response.data));
  }

  /**
   * Track by order ID (internal tracking)
   */
  trackByOrderId(orderId: string): Observable<TrackOrderResponse> {
    return this.http.get<DeliveryApiResponse<TrackOrderResponse>>(`${this.apiUrl}/track-order/${orderId}`)
      .pipe(map(response => response.data));
  }

  // ==================== PINCODE MANAGEMENT ====================

  /**
   * Get all pincodes with pagination
   */
  getPincodes(params?: {
    page?: number;
    limit?: number;
    search?: string;
    zone?: string;
    isServiceable?: boolean;
  }): Observable<{ pincodes: Pincode[]; pagination: any }> {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', params.page.toString());
    if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.zone) httpParams = httpParams.set('zone', params.zone);
    if (params?.isServiceable !== undefined) {
      httpParams = httpParams.set('isServiceable', params.isServiceable.toString());
    }

    return this.http.get<any>(`${this.apiUrl}/pincodes`, { params: httpParams })
      .pipe(map(response => ({
        pincodes: response.data?.pincodes || response.data || [],
        pagination: response.data?.pagination || response.meta || {}
      })));
  }

  /**
   * Add or update a single pincode
   */
  addOrUpdatePincode(request: PincodeRequest): Observable<Pincode> {
    return this.http.post<DeliveryApiResponse<Pincode>>(`${this.apiUrl}/pincode`, request)
      .pipe(map(response => response.data));
  }

  /**
   * Bulk upload pincodes
   */
  bulkUploadPincodes(request: BulkPincodeRequest): Observable<BulkPincodeResponse> {
    return this.http.post<DeliveryApiResponse<BulkPincodeResponse>>(`${this.apiUrl}/pincode/bulk`, request)
      .pipe(map(response => response.data));
  }

  /**
   * Delete a pincode by pincode number
   */
  deletePincode(pincode: string): Observable<{ pincode: string }> {
    return this.http.delete<DeliveryApiResponse<{ pincode: string }>>(`${this.apiUrl}/pincode/${pincode}`)
      .pipe(map(response => response.data));
  }

  /**
   * Bulk delete pincodes
   */
  bulkDeletePincodes(pincodes: string[]): Observable<{ deleted: number; requested: number }> {
    return this.http.post<DeliveryApiResponse<{ deleted: number; requested: number }>>(`${this.apiUrl}/pincode/bulk-delete`, { pincodes })
      .pipe(map(response => response.data));
  }

  /**
   * Check pincode serviceability
   */
  checkPincode(pincode: string): Observable<Pincode | null> {
    return this.http.get<DeliveryApiResponse<Pincode>>(`${this.apiUrl}/check-pincode/${pincode}`)
      .pipe(map(response => response.data || null));
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Get status badge color
   */
  getStatusColor(status: string | undefined | null): { bg: string; text: string } {
    if (!status) {
      return { bg: 'bg-gray-100 dark:bg-gray-900/30', text: 'text-gray-700 dark:text-gray-400' };
    }
    const statusColors: Record<string, { bg: string; text: string }> = {
      'NEW': { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400' },
      'READY_TO_SHIP': { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-400' },
      'PICKED_UP': { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400' },
      'IN_TRANSIT': { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400' },
      'OUT_FOR_DELIVERY': { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400' },
      'DELIVERED': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400' },
      'CANCELLED': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400' },
      'RTO_INITIATED': { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-700 dark:text-rose-400' },
      'RTO_DELIVERED': { bg: 'bg-gray-100 dark:bg-gray-900/30', text: 'text-gray-700 dark:text-gray-400' },
      'pending': { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400' },
      'confirmed': { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400' },
      'packed': { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-400' },
      'shipped': { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400' },
      'out_for_delivery': { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400' },
      'delivered': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400' },
      'cancelled': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400' }
    };
    return statusColors[status] || { bg: 'bg-gray-100 dark:bg-gray-900/30', text: 'text-gray-700 dark:text-gray-400' };
  }

  /**
   * Format status for display
   */
  formatStatus(status: string | undefined | null): string {
    if (!status) return 'Unknown';
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }
}
