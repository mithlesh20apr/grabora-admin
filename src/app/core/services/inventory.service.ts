import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { InventoryItem, InventoryCreateDto, InventoryUpdateDto } from '../models/inventory.model';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}inventory`;

  /**
   * Create a new inventory item
   * @param inventory - Inventory data
   * @returns Observable<InventoryItem>
   */
  createInventoryItem(inventory: InventoryCreateDto): Observable<InventoryItem> {
    return this.http.post<any>(this.apiUrl, inventory).pipe(
      map((res: any) => (res?.data?.inventory || res?.data || res) as InventoryItem)
    );
  }

  /**
   * Get all inventory items
   * @returns Observable<InventoryItem[]>
   */
  getAllInventoryItems(): Observable<InventoryItem[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map((res: any) => (res?.data?.inventories || res?.data || res) as InventoryItem[])
    );
  }

  /**
   * Get inventory by Product ID
   * @param productId - Product ID
   * @returns Observable<InventoryItem[]>
   */
  getInventoryByProductId(productId: string): Observable<InventoryItem[]> {
    return this.http.get<any>(`${this.apiUrl}/product/${productId}`).pipe(
      map((res: any) => (res?.data?.inventories || res?.data || res) as InventoryItem[])
    );
  }

  /**
   * Get inventory by SKU
   * @param sku - SKU code
   * @returns Observable<InventoryItem>
   */
  getInventoryBySKU(sku: string): Observable<InventoryItem> {
    return this.http.get<any>(`${this.apiUrl}/sku/${sku}`).pipe(
      map((res: any) => (res?.data?.inventory || res?.data || res) as InventoryItem)
    );
  }

  /**
   * Update inventory by SKU
   * @param sku - SKU code
   * @param inventory - Updated inventory data
   * @returns Observable<InventoryItem>
   */
  updateInventoryItem(sku: string, inventory: InventoryUpdateDto): Observable<InventoryItem> {
    return this.http.put<any>(`${this.apiUrl}/sku/${sku}`, inventory).pipe(
      map((res: any) => (res?.data?.inventory || res?.data || res) as InventoryItem)
    );
  }

  /**
   * Delete inventory by SKU
   * @param sku - SKU code
   * @returns Observable<any>
   */
  deleteInventoryItem(sku: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/sku/${sku}`).pipe(
      map((res: any) => res)
    );
  }
}
