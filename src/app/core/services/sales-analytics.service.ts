import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface SalesData {
  date: string;
  revenue: number;
  orders: number;
}

export interface MonthlySalesResponse {
  data: SalesData[];
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class SalesAnalyticsService {
  private apiUrl = `${environment.apiUrl}admin`;

  constructor(private http: HttpClient) {}

  /**
   * Get daily sales data for the last 30 days
   */
  getDailySales(days: number = 30): Observable<SalesData[]> {
    return this.http.get<any>(`${this.apiUrl}/sales/daily?days=${days}`)
      .pipe(
        map(response => {
          const data = response.data || response || [];
          // Return data if available, otherwise use order-based calculation
          return Array.isArray(data) && data.length > 0 ? data : [];
        }),
        catchError(() => {
          // Return empty array on error - component will handle empty state
          return of([]);
        })
      );
  }

  /**
   * Get monthly sales data for the last 12 months
   */
  getMonthlySales(months: number = 12): Observable<SalesData[]> {
    return this.http.get<any>(`${this.apiUrl}/sales/monthly?months=${months}`)
      .pipe(
        map(response => {
          const data = response.data || response || [];
          return Array.isArray(data) && data.length > 0 ? data : [];
        }),
        catchError(() => {
          return of([]);
        })
      );
  }

  /**
   * Get weekly sales data
   */
  getWeeklySales(weeks: number = 8): Observable<SalesData[]> {
    return this.http.get<any>(`${this.apiUrl}/sales/weekly?weeks=${weeks}`)
      .pipe(
        map(response => {
          const data = response.data || response || [];
          return Array.isArray(data) && data.length > 0 ? data : [];
        }),
        catchError(() => {
          return of([]);
        })
      );
  }

  /**
   * Get sales analytics summary
   */
  getSalesSummary(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/sales/summary`)
      .pipe(
        map(response => response.data || response || {}),
        catchError(() => of({}))
      );
  }

  /**
   * Get sales by category
   */
  getSalesByCategory(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/sales/by-category`)
      .pipe(
        map(response => response.data || response || []),
        catchError(() => of([]))
      );
  }

  /**
   * Get top selling products
   */
  getTopSellingProducts(limit: number = 10): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/sales/top-products?limit=${limit}`)
      .pipe(
        map(response => response.data || response || []),
        catchError(() => of([]))
      );
  }
}
