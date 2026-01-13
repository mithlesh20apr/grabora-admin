import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

export interface SalesData {
  date: string;
  revenue: number;
  orders: number;
}

@Component({
  selector: 'app-sales-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sales-chart.component.html'
})
export class SalesChartComponent implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  dailySales = signal<SalesData[]>([]);
  monthlySales = signal<SalesData[]>([]);
  loading = signal(true);
  selectedView = signal<'daily' | 'monthly'>('daily');

  ngOnInit(): void {
    this.loadSalesData();
  }

  loadSalesData(): void {
    this.loading.set(true);
    
    // Fetch all orders and aggregate
    this.http.get<any>(`${this.apiUrl}orders?limit=1000&sort=-createdAt`)
      .subscribe({
        next: (response) => {
          // Handle different response structures
          let orders: any[] = [];
          
          if (Array.isArray(response)) {
            orders = response;
          } else if (response?.data?.orders && Array.isArray(response.data.orders)) {
            orders = response.data.orders;
          } else if (Array.isArray(response?.data)) {
            orders = response.data;
          } else if (response?.orders && Array.isArray(response.orders)) {
            orders = response.orders;
          }
          
          // Aggregate for both views
          const dailyData = this.aggregateOrders(orders, 'daily');
          const monthlyData = this.aggregateOrders(orders, 'monthly');
          
          this.dailySales.set(dailyData);
          this.monthlySales.set(monthlyData);
          this.loading.set(false);
        },
        error: () => {
          this.dailySales.set([]);
          this.monthlySales.set([]);
          this.loading.set(false);
        }
      });
  }

  /**
   * Aggregate orders into daily or monthly sales data
   */
  private aggregateOrders(orders: any[], type: 'daily' | 'monthly'): SalesData[] {
    const salesMap = new Map<string, { revenue: number; orders: number }>();
    
    orders.forEach((order) => {
      if (!order.createdAt) return;
      
      const date = new Date(order.createdAt);
      let key: string;
      
      if (type === 'daily') {
        key = date.toISOString().split('T')[0]; // YYYY-MM-DD
      } else {
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`; // YYYY-MM-01
      }
      
      // Try different amount fields
      const amount = order.totalAmount || order.total || order.grandTotal || order.amount || 0;
      
      if (salesMap.has(key)) {
        const existing = salesMap.get(key)!;
        existing.revenue += amount;
        existing.orders += 1;
      } else {
        salesMap.set(key, { revenue: amount, orders: 1 });
      }
    });

    // Convert to array and sort by date
    const result: SalesData[] = [];
    salesMap.forEach((value, date) => {
      result.push({
        date,
        revenue: value.revenue,
        orders: value.orders
      });
    });

    // Sort by date ascending
    result.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Limit to last N entries
    const limit = type === 'daily' ? 30 : 12;
    return result.slice(-limit);
  }

  switchView(view: 'daily' | 'monthly'): void {
    this.selectedView.set(view);
  }

  getCurrentData(): SalesData[] {
    return this.selectedView() === 'daily' ? this.dailySales() : this.monthlySales();
  }

  getMaxRevenue(): number {
    const data = this.getCurrentData();
    if (data.length === 0) return 100;
    const maxValue = Math.max(...data.map(d => d.revenue));
    return maxValue * 1.2;
  }

  getMaxOrders(): number {
    const data = this.getCurrentData();
    if (data.length === 0) return 10;
    const maxValue = Math.max(...data.map(d => d.orders));
    return maxValue * 1.2;
  }

  getActualMaxRevenue(): number {
    const data = this.getCurrentData();
    if (data.length === 0) return 0;
    return Math.max(...data.map(d => d.revenue));
  }

  getBarHeight(value: number, max: number): number {
    if (max === 0) return 0;
    const height = (value / max) * 100;
    return Math.max(height, 2);
  }

  getBarHeightPx(value: number, max: number, maxHeight: number): number {
    if (max === 0 || value === 0) return 4; // Minimum visible height
    const height = (value / max) * maxHeight;
    return Math.max(height, 4); // At least 4px for visibility
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    if (this.selectedView() === 'daily') {
      return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    } else {
      return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    }
  }

  formatCurrency(amount: number): string {
    if (amount >= 1000000) {
      return '₹' + (amount / 1000000).toFixed(1) + 'M';
    } else if (amount >= 1000) {
      return '₹' + (amount / 1000).toFixed(1) + 'K';
    }
    return '₹' + amount.toFixed(0);
  }

  getTotalRevenue(): number {
    return this.getCurrentData().reduce((sum, item) => sum + item.revenue, 0);
  }

  getTotalOrders(): number {
    return this.getCurrentData().reduce((sum, item) => sum + item.orders, 0);
  }

  getAverageOrderValue(): number {
    const total = this.getTotalOrders();
    return total > 0 ? this.getTotalRevenue() / total : 0;
  }
}
