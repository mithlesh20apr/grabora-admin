import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, interval, forkJoin, tap, catchError, of, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Question } from '../models/question.model';

export type NotificationType = 'question' | 'order' | 'refund' | 'user' | 'inventory' | 'system';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: Date | string;
  link?: string;
  icon?: string;
  color?: string;
}

export interface NotificationSummary {
  totalUnread: number;
  pendingQuestions: number;
  newOrders: number;
  pendingRefunds: number;
  newUsers: number;
  lowInventory: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // LocalStorage keys for persistence
  private readonly READ_NOTIFICATIONS_KEY = 'admin_read_notifications';
  private readonly DISMISSED_NOTIFICATIONS_KEY = 'admin_dismissed_notifications';

  // Signals for reactive state
  private _notifications = signal<Notification[]>([]);
  private _pendingQuestions = signal<Question[]>([]);
  private _newOrders = signal<any[]>([]);
  private _pendingRefunds = signal<any[]>([]);
  private _newUsers = signal<any[]>([]);
  private _lowInventoryItems = signal<any[]>([]);
  private _summary = signal<NotificationSummary>({
    totalUnread: 0,
    pendingQuestions: 0,
    newOrders: 0,
    pendingRefunds: 0,
    newUsers: 0,
    lowInventory: 0
  });

  // Track read and dismissed notifications (persisted in localStorage)
  private readNotificationIds = signal<Set<string>>(new Set());
  private dismissedNotificationIds = signal<Set<string>>(new Set());

  // Public readonly signals
  notifications = this._notifications.asReadonly();
  pendingQuestions = this._pendingQuestions.asReadonly();
  newOrders = this._newOrders.asReadonly();
  pendingRefunds = this._pendingRefunds.asReadonly();
  newUsers = this._newUsers.asReadonly();
  lowInventoryItems = this._lowInventoryItems.asReadonly();
  summary = this._summary.asReadonly();

  // Computed values
  hasUnreadNotifications = computed(() => this._summary().totalUnread > 0);
  unreadCount = computed(() => this._summary().totalUnread);

  // Polling
  private pollingInterval = 30000; // 30 seconds
  private pollingSubscription: Subscription | null = null;

  constructor() {
    // Load persisted read/dismissed state from localStorage
    this.loadPersistedState();
    // Initial fetch
    this.fetchAllNotifications();
  }

  /**
   * Load read and dismissed notification IDs from localStorage
   */
  private loadPersistedState(): void {
    try {
      const readIds = localStorage.getItem(this.READ_NOTIFICATIONS_KEY);
      const dismissedIds = localStorage.getItem(this.DISMISSED_NOTIFICATIONS_KEY);
      
      if (readIds) {
        this.readNotificationIds.set(new Set(JSON.parse(readIds)));
      }
      if (dismissedIds) {
        this.dismissedNotificationIds.set(new Set(JSON.parse(dismissedIds)));
      }
      
      // Clean up old entries (older than 7 days) - Optional cleanup
      this.cleanupOldEntries();
    } catch (e) {
      // Silently handle localStorage errors
    }
  }

  /**
   * Save read notification IDs to localStorage
   */
  private saveReadState(): void {
    try {
      const ids = Array.from(this.readNotificationIds());
      localStorage.setItem(this.READ_NOTIFICATIONS_KEY, JSON.stringify(ids));
    } catch (e) {
      // Silently handle localStorage errors
    }
  }

  /**
   * Save dismissed notification IDs to localStorage
   */
  private saveDismissedState(): void {
    try {
      const ids = Array.from(this.dismissedNotificationIds());
      localStorage.setItem(this.DISMISSED_NOTIFICATIONS_KEY, JSON.stringify(ids));
    } catch (e) {
      // Silently handle localStorage errors
    }
  }

  /**
   * Clean up old notification entries (keep only last 7 days worth)
   */
  private cleanupOldEntries(): void {
    // This will be cleaned up naturally when notifications rebuild
    // Old IDs that don't match any current notifications won't affect anything
  }

  /**
   * Start polling for new notifications
   */
  startPolling(): void {
    if (this.pollingSubscription) return;
    
    this.pollingSubscription = interval(this.pollingInterval).subscribe(() => {
      this.fetchAllNotifications();
    });
  }

  /**
   * Stop polling
   */
  stopPolling(): void {
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
      this.pollingSubscription = null;
    }
  }

  /**
   * Fetch all notification types
   */
  fetchAllNotifications(): void {
    forkJoin({
      questions: this.fetchPendingQuestionsApi(),
      orders: this.fetchNewOrdersApi(),
      refunds: this.fetchPendingRefundsApi(),
      users: this.fetchNewUsersApi(),
      inventory: this.fetchLowInventoryApi()
    }).subscribe({
      next: (results) => {
        this._pendingQuestions.set(results.questions);
        this._newOrders.set(results.orders);
        this._pendingRefunds.set(results.refunds);
        this._newUsers.set(results.users);
        this._lowInventoryItems.set(results.inventory);
        
        this.buildNotificationsList();
        this.updateSummary();
      },
      error: () => {
        // Silently handle API errors
      }
    });
  }

  /**
   * Fetch pending questions (legacy method for backwards compatibility)
   */
  fetchPendingQuestions(): void {
    this.fetchAllNotifications();
  }

  private fetchPendingQuestionsApi(): Observable<Question[]> {
    // Fetch unanswered questions (questions that need admin attention)
    return this.http.get<any>(`${this.apiUrl}questions?answered=false&limit=10&sort=-createdAt`).pipe(
      map(response => {
        const questions = response.data?.questions || response.data || response.questions || response || [];
        return Array.isArray(questions) ? questions : [];
      }),
      catchError(() => of([]))
    );
  }

  private fetchNewOrdersApi(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}orders?status=pending,processing&limit=10&sort=-createdAt`).pipe(
      map(response => {
        const orders = response.data?.orders || response.data || [];
        return Array.isArray(orders) ? orders : [];
      }),
      catchError(() => of([]))
    );
  }

  private fetchPendingRefundsApi(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}refunds?status=pending&limit=10&sort=-createdAt`).pipe(
      map(response => response.data?.refunds || response.data || []),
      catchError(() => of([]))
    );
  }

  private fetchNewUsersApi(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}admin/users?limit=10&sort=-createdAt`).pipe(
      map(response => {
        const users = response.data?.users || response.data || [];
        // Filter to only show users from last 24 hours
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return (Array.isArray(users) ? users : []).filter((user: any) => 
          new Date(user.createdAt) > yesterday
        );
      }),
      catchError(() => of([]))
    );
  }

  private fetchLowInventoryApi(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}inventory?lowStock=true&limit=10`).pipe(
      map(response => response.data?.items || response.data || []),
      catchError(() => of([]))
    );
  }

  /**
   * Build consolidated notifications list
   */
  private buildNotificationsList(): void {
    const notifications: Notification[] = [];
    const readIds = this.readNotificationIds();
    const dismissedIds = this.dismissedNotificationIds();

    // Add question notifications
    this._pendingQuestions().forEach(q => {
      const id = `question-${q._id}`;
      // Skip dismissed notifications
      if (dismissedIds.has(id)) return;
      
      notifications.push({
        id,
        type: 'question',
        title: 'New Question',
        message: this.truncateText(q.question, 60),
        data: q,
        isRead: readIds.has(id),
        createdAt: q.createdAt,
        link: '/dashboard/questions',
        icon: 'question',
        color: 'orange'
      });
    });

    // Add order notifications
    this._newOrders().forEach(o => {
      const id = `order-${o._id}`;
      // Skip dismissed notifications
      if (dismissedIds.has(id)) return;
      
      notifications.push({
        id,
        type: 'order',
        title: 'New Order',
        message: `Order #${o.orderNumber || o._id?.slice(-6)} - ${this.formatCurrency(o.totalAmount || o.total)}`,
        data: o,
        isRead: readIds.has(id),
        createdAt: o.createdAt,
        link: '/dashboard/orders',
        icon: 'order',
        color: 'green'
      });
    });

    // Add refund notifications
    this._pendingRefunds().forEach(r => {
      const id = `refund-${r._id}`;
      // Skip dismissed notifications
      if (dismissedIds.has(id)) return;
      
      notifications.push({
        id,
        type: 'refund',
        title: 'Refund Request',
        message: `Refund for ${this.formatCurrency(r.amount)} - ${r.reason || 'No reason provided'}`,
        data: r,
        isRead: readIds.has(id),
        createdAt: r.createdAt,
        link: '/dashboard/refunds',
        icon: 'refund',
        color: 'red'
      });
    });

    // Add new user notifications
    this._newUsers().forEach(u => {
      const id = `user-${u._id}`;
      // Skip dismissed notifications
      if (dismissedIds.has(id)) return;
      
      notifications.push({
        id,
        type: 'user',
        title: 'New User',
        message: `${u.firstName || ''} ${u.lastName || ''} joined`.trim() || u.email,
        data: u,
        isRead: readIds.has(id),
        createdAt: u.createdAt,
        link: '/dashboard/users',
        icon: 'user',
        color: 'blue'
      });
    });

    // Add low inventory notifications
    this._lowInventoryItems().forEach(i => {
      const id = `inventory-${i._id}`;
      // Skip dismissed notifications
      if (dismissedIds.has(id)) return;
      
      // Get product name from various possible fields
      const productName = i.productName || i.product?.title || i.product?.name || i.title || i.name || i.sku || 'Product';
      // Get quantity from various possible fields
      const quantity = i.quantity ?? i.stock ?? i.availableStock ?? 0;
      
      notifications.push({
        id,
        type: 'inventory',
        title: 'Low Stock Alert',
        message: `${productName} - Only ${quantity} left`,
        data: i,
        isRead: readIds.has(id),
        createdAt: i.updatedAt || new Date(),
        link: '/dashboard/inventory',
        icon: 'inventory',
        color: 'yellow'
      });
    });

    // Sort by date
    notifications.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    this._notifications.set(notifications);
  }

  /**
   * Update notification summary
   */
  private updateSummary(): void {
    // Count only unread and non-dismissed notifications
    const readIds = this.readNotificationIds();
    const dismissedIds = this.dismissedNotificationIds();
    
    const countUnread = (items: any[], prefix: string) => {
      return items.filter(item => {
        const id = `${prefix}-${item._id}`;
        return !readIds.has(id) && !dismissedIds.has(id);
      }).length;
    };

    const questionsCount = countUnread(this._pendingQuestions(), 'question');
    const ordersCount = countUnread(this._newOrders(), 'order');
    const refundsCount = countUnread(this._pendingRefunds(), 'refund');
    const usersCount = countUnread(this._newUsers(), 'user');
    const inventoryCount = countUnread(this._lowInventoryItems(), 'inventory');

    this._summary.set({
      totalUnread: questionsCount + ordersCount + refundsCount + usersCount + inventoryCount,
      pendingQuestions: questionsCount,
      newOrders: ordersCount,
      pendingRefunds: refundsCount,
      newUsers: usersCount,
      lowInventory: inventoryCount
    });
  }

  /**
   * Mark notification as read (persisted)
   */
  markAsRead(notificationId: string): void {
    // Add to read set and persist
    this.readNotificationIds.update(ids => {
      const newSet = new Set(ids);
      newSet.add(notificationId);
      return newSet;
    });
    this.saveReadState();
    
    // Update notification in list
    const notifications = this._notifications();
    const updated = notifications.map(n => 
      n.id === notificationId ? { ...n, isRead: true } : n
    );
    this._notifications.set(updated);
    
    // Update summary
    this.updateSummary();
  }

  /**
   * Mark all notifications as read (persisted)
   */
  markAllAsRead(): void {
    const notifications = this._notifications();
    
    // Add all notification IDs to read set
    this.readNotificationIds.update(ids => {
      const newSet = new Set(ids);
      notifications.forEach(n => newSet.add(n.id));
      return newSet;
    });
    this.saveReadState();
    
    // Update all notifications
    const updated = notifications.map(n => ({ ...n, isRead: true }));
    this._notifications.set(updated);
    
    // Update summary
    this.updateSummary();
  }

  /**
   * Dismiss/remove a notification (persisted - won't show again until cleared)
   */
  dismissNotification(notificationId: string): void {
    // Add to dismissed set and persist
    this.dismissedNotificationIds.update(ids => {
      const newSet = new Set(ids);
      newSet.add(notificationId);
      return newSet;
    });
    this.saveDismissedState();
    
    // Remove from notifications list
    const notifications = this._notifications();
    const filtered = notifications.filter(n => n.id !== notificationId);
    this._notifications.set(filtered);
    
    // Update summary
    this.updateSummary();
  }

  /**
   * Clear all dismissed notifications (they will reappear on next fetch)
   */
  clearDismissedNotifications(): void {
    this.dismissedNotificationIds.set(new Set());
    localStorage.removeItem(this.DISMISSED_NOTIFICATIONS_KEY);
    this.fetchAllNotifications();
  }

  /**
   * Clear all read status (all will show as unread)
   */
  clearReadStatus(): void {
    this.readNotificationIds.set(new Set());
    localStorage.removeItem(this.READ_NOTIFICATIONS_KEY);
    this.fetchAllNotifications();
  }

  // ===== Helper Methods =====

  getUserName(question: Question): string {
    if (typeof question.userId === 'object' && question.userId) {
      const user = question.userId;
      if (user.firstName || user.lastName) {
        return `${user.firstName || ''} ${user.lastName || ''}`.trim();
      }
      return user.username || user.email || 'Unknown User';
    }
    return 'Unknown User';
  }

  getProductName(question: Question): string {
    if (typeof question.productId === 'object' && question.productId) {
      const product = question.productId as any;
      if (product.title) return product.title;
      if (product.name) return product.name;
      if (product.sku) return `SKU: ${product.sku}`;
    }
    // If productId is string (not populated), show generic text
    if (typeof question.productId === 'string') {
      return 'Product Question';
    }
    return 'General Question';
  }

  getRelativeTime(date: Date | string): string {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return then.toLocaleDateString();
  }

  private truncateText(text: string, maxLength: number): string {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  private formatCurrency(amount: number): string {
    if (!amount) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  getUserDisplayName(user: any): string {
    if (!user) return 'Unknown User';
    if (user.firstName || user.lastName) {
      return `${user.firstName || ''} ${user.lastName || ''}`.trim();
    }
    return user.username || user.email || 'Unknown User';
  }

  getNotificationIcon(type: NotificationType): string {
    const icons: Record<NotificationType, string> = {
      question: 'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      order: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
      refund: 'M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6',
      user: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      inventory: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
      system: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
    };
    return icons[type] || icons.system;
  }

  getNotificationColor(type: NotificationType): { bg: string; text: string; badge: string } {
    const colors: Record<NotificationType, { bg: string; text: string; badge: string }> = {
      question: { bg: 'bg-orange-500', text: 'text-orange-600', badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
      order: { bg: 'bg-green-500', text: 'text-green-600', badge: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
      refund: { bg: 'bg-red-500', text: 'text-red-600', badge: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
      user: { bg: 'bg-blue-500', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
      inventory: { bg: 'bg-yellow-500', text: 'text-yellow-600', badge: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
      system: { bg: 'bg-gray-500', text: 'text-gray-600', badge: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400' }
    };
    return colors[type] || colors.system;
  }
}
