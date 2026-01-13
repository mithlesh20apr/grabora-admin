import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DropdownComponent } from '../../ui/dropdown/dropdown.component';
import { DropdownItemComponent } from '../../ui/dropdown/dropdown-item/dropdown-item.component';
import { NotificationService, Notification, NotificationType } from '../../../../core/services/notification.service';
import { Question } from '../../../../core/models/question.model';

@Component({
  selector: 'app-notification-dropdown',
  templateUrl: './notification-dropdown.component.html',
  imports: [CommonModule, RouterModule, DropdownComponent, DropdownItemComponent]
})
export class NotificationDropdownComponent implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);

  isOpen = false;

  // Reactive signals from service
  notifications = this.notificationService.notifications;
  pendingQuestions = this.notificationService.pendingQuestions;
  newOrders = this.notificationService.newOrders;
  pendingRefunds = this.notificationService.pendingRefunds;
  newUsers = this.notificationService.newUsers;
  lowInventoryItems = this.notificationService.lowInventoryItems;
  summary = this.notificationService.summary;
  unreadCount = this.notificationService.unreadCount;
  hasUnread = this.notificationService.hasUnreadNotifications;

  ngOnInit(): void {
    // Fetch all notifications on init
    this.notificationService.fetchAllNotifications();
    // Start polling for new notifications
    this.notificationService.startPolling();
  }

  ngOnDestroy(): void {
    this.notificationService.stopPolling();
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }

  closeDropdown(): void {
    this.isOpen = false;
  }

  markAsRead(notificationId: string): void {
    this.notificationService.markAsRead(notificationId);
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead();
  }

  dismissNotification(notificationId: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.notificationService.dismissNotification(notificationId);
  }

  getRelativeTime(date: Date | string): string {
    return this.notificationService.getRelativeTime(date);
  }

  getNotificationIcon(type: NotificationType): string {
    return this.notificationService.getNotificationIcon(type);
  }

  getNotificationColor(type: NotificationType): { bg: string; text: string; badge: string } {
    return this.notificationService.getNotificationColor(type);
  }

  getNotificationBadgeText(type: NotificationType): string {
    const badgeText: Record<NotificationType, string> = {
      question: 'Question',
      order: 'Order',
      refund: 'Refund',
      user: 'New User',
      inventory: 'Low Stock',
      system: 'System'
    };
    return badgeText[type] || 'Notification';
  }

  getUserName(question: Question): string {
    return this.notificationService.getUserName(question);
  }

  getProductName(question: Question): string {
    return this.notificationService.getProductName(question);
  }

  getUserAvatar(notification: Notification): string | null {
    const data = notification.data;
    if (!data) return null;
    
    // For questions
    if (notification.type === 'question' && typeof data.userId === 'object' && data.userId?.avatar) {
      return data.userId.avatar;
    }
    // For users
    if (notification.type === 'user' && data.avatar) {
      return data.avatar;
    }
    // For orders
    if (notification.type === 'order' && typeof data.userId === 'object' && data.userId?.avatar) {
      return data.userId.avatar;
    }
    return null;
  }

  getInitials(notification: Notification): string {
    const data = notification.data;
    let name = '';
    
    if (notification.type === 'question') {
      name = this.notificationService.getUserName(data);
    } else if (notification.type === 'user') {
      name = this.notificationService.getUserDisplayName(data);
    } else if (notification.type === 'order') {
      name = data.userId ? this.notificationService.getUserDisplayName(data.userId) : 'Order';
    } else if (notification.type === 'refund') {
      name = 'Refund';
    } else if (notification.type === 'inventory') {
      name = 'Stock';
    } else {
      name = 'System';
    }
    
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }
}