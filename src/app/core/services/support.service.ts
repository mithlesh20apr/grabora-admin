import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Ticket,
  TicketStats,
  TicketListParams,
  TicketListResponse,
  CreateReplyPayload,
  AssignTicketPayload,
  UpdateStatusPayload,
  UpdatePriorityPayload,
  TicketNotification,
  SupportTeamMember,
  TeamWorkloadResponse,
  AutoAssignResponse,
  BulkAssignPayload,
  TransferTicketPayload
} from '../models/support.model';

interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
  meta?: any;
}

@Injectable({
  providedIn: 'root'
})
export class SupportService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}support/admin`;
  
  // Real-time notifications subject
  private notificationsSubject = new BehaviorSubject<TicketNotification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();
  
  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  /**
   * Get dashboard statistics
   */
  getDashboardStats(): Observable<TicketStats> {
    return this.http.get<ApiResponse<TicketStats>>(`${this.baseUrl}/dashboard`)
      .pipe(map(response => response.data));
  }

  /**
   * Get all tickets with filters and pagination
   */
  getTickets(params: TicketListParams = {}): Observable<TicketListResponse> {
    let httpParams = new HttpParams();
    
    if (params.page) httpParams = httpParams.set('pag e', params.page.toString());
    if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
    if (params.status && params.status !== 'all') httpParams = httpParams.set('status', params.status);
    if (params.priority && params.priority !== 'all') httpParams = httpParams.set('priority', params.priority);
    if (params.category && params.category !== 'all') httpParams = httpParams.set('category', params.category);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.sort) httpParams = httpParams.set('sort', params.sort);
    console.log(`${this.baseUrl}/tickets`, { params: httpParams.toString() });
    return this.http.get<ApiResponse<Ticket[]> & { meta: TicketListResponse['meta'] }>(`${this.baseUrl}/tickets`, { params: httpParams })
      .pipe(map(response => ({
        tickets: response.data,
        meta: response.meta
      })));
  }

  /**
   * Get ticket details by ID
   */
  getTicketById(id: string): Observable<Ticket> {
    return this.http.get<ApiResponse<Ticket>>(`${this.baseUrl}/tickets/${id}`)
      .pipe(map(response => response.data));
  }

  /**
   * Send admin reply to a ticket
   */
  replyToTicket(ticketId: string, payload: CreateReplyPayload): Observable<Ticket> {
    return this.http.post<ApiResponse<Ticket>>(`${this.baseUrl}/tickets/${ticketId}/reply`, payload)
      .pipe(map(response => response.data));
  }

  /**
   * Assign ticket to an admin/agent
   */
  assignTicket(ticketId: string, payload: AssignTicketPayload): Observable<Ticket> {
    return this.http.put<ApiResponse<Ticket>>(`${this.baseUrl}/tickets/${ticketId}/assign`, payload)
      .pipe(map(response => response.data));
  }

  /**
   * Update ticket status
   */
  updateTicketStatus(ticketId: string, payload: UpdateStatusPayload): Observable<Ticket> {
    return this.http.put<ApiResponse<Ticket>>(`${this.baseUrl}/tickets/${ticketId}/status`, payload)
      .pipe(map(response => response.data));
  }

  /**
   * Update ticket priority
   */
  updateTicketPriority(ticketId: string, payload: UpdatePriorityPayload): Observable<Ticket> {
    return this.http.put<ApiResponse<Ticket>>(`${this.baseUrl}/tickets/${ticketId}/priority`, payload)
      .pipe(map(response => response.data));
  }

  /**
   * Mark ticket as read
   */
  markAsRead(ticketId: string): Observable<Ticket> {
    return this.http.put<ApiResponse<Ticket>>(`${this.baseUrl}/tickets/${ticketId}/read`, {})
      .pipe(map(response => response.data));
  }

  /**
   * Get notifications
   */
  getNotifications(limit: number = 20): Observable<TicketNotification[]> {
    return this.http.get<ApiResponse<TicketNotification[]>>(`${this.baseUrl}/notifications`, {
      params: new HttpParams().set('limit', limit.toString())
    }).pipe(
      map(response => response.data),
      tap(notifications => {
        this.notificationsSubject.next(notifications);
        this.unreadCountSubject.next(notifications.filter(n => !n.isRead).length);
      })
    );
  }

  /**
   * Mark notification as read
   */
  markNotificationAsRead(notificationId: string): Observable<void> {
    return this.http.put<ApiResponse<void>>(`${this.baseUrl}/notifications/${notificationId}/read`, {})
      .pipe(
        map(response => response.data),
        tap(() => {
          const current = this.notificationsSubject.value;
          const updated = current.map(n => 
            n._id === notificationId ? { ...n, isRead: true } : n
          );
          this.notificationsSubject.next(updated);
          this.unreadCountSubject.next(updated.filter(n => !n.isRead).length);
        })
      );
  }

  /**
   * Mark all notifications as read
   */
  markAllNotificationsAsRead(): Observable<void> {
    return this.http.put<ApiResponse<void>>(`${this.baseUrl}/notifications/read-all`, {})
      .pipe(
        map(response => response.data),
        tap(() => {
          const current = this.notificationsSubject.value;
          const updated = current.map(n => ({ ...n, isRead: true }));
          this.notificationsSubject.next(updated);
          this.unreadCountSubject.next(0);
        })
      );
  }

  /**
   * Get admin/agent list for assignment
   */
  getAgents(): Observable<{ _id: string; name: string; email: string; avatar?: string }[]> {
    return this.http.get<ApiResponse<{ _id: string; name: string; email: string; avatar?: string }[]>>(
      `${this.baseUrl}/agents`
    ).pipe(map(response => response.data));
  }

  /**
   * Get support team members
   */
  getTeamMembers(): Observable<SupportTeamMember[]> {
    return this.http.get<ApiResponse<SupportTeamMember[]>>(`${this.baseUrl}/team`)
      .pipe(map(response => response.data));
  }

  /**
   * Get team workload distribution
   */
  getTeamWorkload(): Observable<TeamWorkloadResponse> {
    return this.http.get<ApiResponse<TeamWorkloadResponse>>(`${this.baseUrl}/team/workload`)
      .pipe(map(response => response.data));
  }

  /**
   * Auto-assign ticket to agent with least open tickets
   */
  autoAssignTicket(ticketId: string): Observable<AutoAssignResponse> {
    return this.http.post<ApiResponse<AutoAssignResponse>>(`${this.baseUrl}/tickets/${ticketId}/auto-assign`, {})
      .pipe(map(response => response.data));
  }

  /**
   * Bulk assign multiple tickets to an agent
   */
  bulkAssignTickets(payload: BulkAssignPayload): Observable<{ success: boolean; message: string }> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/tickets/bulk-assign`, payload)
      .pipe(map(response => ({ success: response.success, message: response.message })));
  }

  /**
   * Transfer ticket to another agent
   */
  transferTicket(ticketId: string, payload: TransferTicketPayload): Observable<Ticket> {
    return this.http.put<ApiResponse<Ticket>>(`${this.baseUrl}/tickets/${ticketId}/transfer`, payload)
      .pipe(map(response => response.data));
  }

  /**
   * Add new notification to the list (for WebSocket integration)
   */
  addNotification(notification: TicketNotification): void {
    const current = this.notificationsSubject.value;
    this.notificationsSubject.next([notification, ...current]);
    this.unreadCountSubject.next(this.unreadCountSubject.value + 1);
  }

  /**
   * Refresh unread count
   */
  refreshUnreadCount(): void {
    this.getNotifications(50).subscribe();
  }
}
