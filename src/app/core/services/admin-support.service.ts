// ============================================
// ADMIN SUPPORT SERVICE
// Support & Disputes API - Part 7
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import {
  SupportTicket,
  TicketSummary,
  TicketStats,
  Dispute,
  SupportStats,
  TicketFilters,
  CreateTicketRequest,
  AssignTicketRequest,
  UpdateTicketStatusRequest,
  ReplyTicketRequest,
  EscalateTicketRequest,
  ResolveDisputeRequest,
  TicketsListResponse,
  SlaBreachedResponse,
  TicketDetailResponse,
  CreateTicketResponse,
  AssignTicketResponse,
  UpdateTicketResponse,
  ReplyTicketResponse,
  EscalateTicketResponse,
  DisputesListResponse,
  ResolveDisputeResponse,
  SupportStatsResponse,
  TicketStatus,
  TicketPriority,
  TicketType,
  DisputeResolution,
  Pagination
} from '../models/support-ticket.model';
import { ApiResponse } from '../models/seller.model';

@Injectable({
  providedIn: 'root'
})
export class AdminSupportService {
  private readonly apiUrl = `${environment.apiUrl}admin/support`;

  constructor(private http: HttpClient) {}

  // ============================================
  // TICKET LISTING & RETRIEVAL
  // ============================================

  /**
   * Get all support tickets
   * GET /admin/support/tickets
   */
  getTickets(filters?: TicketFilters): Observable<TicketsListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.status) params = params.set('status', filters.status);
      if (filters.priority) params = params.set('priority', filters.priority);
      if (filters.type) params = params.set('type', filters.type);
      if (filters.sellerId) params = params.set('sellerId', filters.sellerId);
      if (filters.userId) params = params.set('userId', filters.userId);
      if (filters.search) params = params.set('search', filters.search);
      if (filters.slaBreached !== undefined) params = params.set('slaBreached', filters.slaBreached.toString());
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder.toString());
    }

    return this.http.get<TicketsListResponse>(`${this.apiUrl}/tickets`, { params });
  }

  /**
   * Get SLA breached tickets
   * GET /admin/support/tickets/sla-breached
   */
  getSlaBreachedTickets(): Observable<SlaBreachedResponse> {
    return this.http.get<SlaBreachedResponse>(`${this.apiUrl}/tickets/sla-breached`);
  }

  /**
   * Get ticket by ID
   * GET /admin/support/tickets/:id
   */
  getTicketById(id: string): Observable<TicketDetailResponse> {
    return this.http.get<TicketDetailResponse>(`${this.apiUrl}/tickets/${id}`);
  }

  // ============================================
  // TICKET MANAGEMENT
  // ============================================

  /**
   * Create new ticket
   * POST /admin/support/tickets
   */
  createTicket(data: CreateTicketRequest): Observable<CreateTicketResponse> {
    return this.http.post<CreateTicketResponse>(`${this.apiUrl}/tickets`, data);
  }

  /**
   * Assign ticket to admin
   * PUT /admin/support/tickets/:id/assign
   */
  assignTicket(id: string, data: AssignTicketRequest): Observable<AssignTicketResponse> {
    return this.http.put<AssignTicketResponse>(`${this.apiUrl}/tickets/${id}/assign`, data);
  }

  /**
   * Update ticket status
   * PUT /admin/support/tickets/:id/status
   */
  updateTicketStatus(id: string, data: UpdateTicketStatusRequest): Observable<UpdateTicketResponse> {
    return this.http.put<UpdateTicketResponse>(`${this.apiUrl}/tickets/${id}/status`, data);
  }

  /**
   * Reply to ticket
   * POST /admin/support/tickets/:id/reply
   */
  replyToTicket(id: string, data: ReplyTicketRequest): Observable<ReplyTicketResponse> {
    return this.http.post<ReplyTicketResponse>(`${this.apiUrl}/tickets/${id}/reply`, data);
  }

  /**
   * Escalate ticket
   * POST /admin/support/tickets/:id/escalate
   */
  escalateTicket(id: string, data: EscalateTicketRequest): Observable<EscalateTicketResponse> {
    return this.http.post<EscalateTicketResponse>(`${this.apiUrl}/tickets/${id}/escalate`, data);
  }

  // ============================================
  // DISPUTES
  // ============================================

  /**
   * Get all disputes
   * GET /admin/support/disputes
   */
  getDisputes(filters?: TicketFilters): Observable<DisputesListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.status) params = params.set('status', filters.status);
      if (filters.priority) params = params.set('priority', filters.priority);
      if (filters.sellerId) params = params.set('sellerId', filters.sellerId);
    }

    return this.http.get<DisputesListResponse>(`${this.apiUrl}/disputes`, { params });
  }

  /**
   * Get dispute by ID
   * GET /admin/support/disputes/:id
   */
  getDisputeById(id: string): Observable<ApiResponse<{ dispute: Dispute }>> {
    return this.http.get<ApiResponse<{ dispute: Dispute }>>(`${this.apiUrl}/disputes/${id}`);
  }

  /**
   * Resolve dispute
   * POST /admin/support/disputes/:id/resolve
   */
  resolveDispute(id: string, data: ResolveDisputeRequest): Observable<ResolveDisputeResponse> {
    return this.http.post<ResolveDisputeResponse>(`${this.apiUrl}/disputes/${id}/resolve`, data);
  }

  // ============================================
  // STATISTICS
  // ============================================

  /**
   * Get support statistics
   * GET /admin/support/stats
   */
  getSupportStats(): Observable<SupportStatsResponse> {
    return this.http.get<SupportStatsResponse>(`${this.apiUrl}/stats`);
  }

  // ============================================
  // HELPER METHODS - TICKETS
  // ============================================

  /**
   * Get tickets list data only
   */
  getTicketsData(filters?: TicketFilters): Observable<{ tickets: TicketSummary[]; stats: TicketStats; pagination: Pagination }> {
    return this.getTickets(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get ticket data only
   */
  getTicketData(id: string): Observable<SupportTicket> {
    return this.getTicketById(id).pipe(
      map(response => response.data.ticket)
    );
  }

  /**
   * Get SLA breached tickets data only
   */
  getSlaBreachedData(): Observable<TicketSummary[]> {
    return this.getSlaBreachedTickets().pipe(
      map(response => response.data.tickets)
    );
  }

  /**
   * Get SLA breached count
   */
  getSlaBreachedCount(): Observable<number> {
    return this.getSlaBreachedTickets().pipe(
      map(response => response.data.total)
    );
  }

  /**
   * Get tickets by status
   */
  getTicketsByStatus(status: TicketStatus, page = 1, limit = 20): Observable<TicketsListResponse> {
    return this.getTickets({ status, page, limit });
  }

  /**
   * Get tickets by priority
   */
  getTicketsByPriority(priority: TicketPriority, page = 1, limit = 20): Observable<TicketsListResponse> {
    return this.getTickets({ priority, page, limit });
  }

  /**
   * Get tickets by type
   */
  getTicketsByType(type: TicketType, page = 1, limit = 20): Observable<TicketsListResponse> {
    return this.getTickets({ type, page, limit });
  }

  /**
   * Get open tickets
   */
  getOpenTickets(page = 1, limit = 20): Observable<TicketsListResponse> {
    return this.getTickets({ status: 'open', page, limit });
  }

  /**
   * Get escalated tickets
   */
  getEscalatedTickets(page = 1, limit = 20): Observable<TicketsListResponse> {
    return this.getTickets({ status: 'escalated', page, limit });
  }

  /**
   * Get critical tickets
   */
  getCriticalTickets(page = 1, limit = 20): Observable<TicketsListResponse> {
    return this.getTickets({ priority: 'critical', page, limit });
  }

  /**
   * Get tickets by seller
   */
  getTicketsBySeller(sellerId: string, page = 1, limit = 20): Observable<TicketsListResponse> {
    return this.getTickets({ sellerId, page, limit });
  }

  /**
   * Search tickets by ID
   */
  searchTickets(query: string, page = 1, limit = 20): Observable<TicketsListResponse> {
    return this.getTickets({ search: query, page, limit });
  }

  // ============================================
  // HELPER METHODS - TICKET ACTIONS
  // ============================================

  /**
   * Resolve ticket
   */
  resolveTicket(id: string, resolution: string, internalNotes?: string): Observable<UpdateTicketResponse> {
    return this.updateTicketStatus(id, { status: 'resolved', resolution, internalNotes });
  }

  /**
   * Close ticket
   */
  closeTicket(id: string, resolution?: string): Observable<UpdateTicketResponse> {
    return this.updateTicketStatus(id, { status: 'closed', resolution });
  }

  /**
   * Mark ticket as in progress
   */
  markInProgress(id: string): Observable<UpdateTicketResponse> {
    return this.updateTicketStatus(id, { status: 'in_progress' });
  }

  /**
   * Mark ticket as pending
   */
  markPending(id: string): Observable<UpdateTicketResponse> {
    return this.updateTicketStatus(id, { status: 'pending' });
  }

  /**
   * Send public reply
   */
  sendPublicReply(id: string, message: string, attachments?: string[]): Observable<ReplyTicketResponse> {
    return this.replyToTicket(id, { message, isInternal: false, attachments });
  }

  /**
   * Add internal note
   */
  addInternalNote(id: string, message: string): Observable<ReplyTicketResponse> {
    return this.replyToTicket(id, { message, isInternal: true });
  }

  // ============================================
  // HELPER METHODS - DISPUTES
  // ============================================

  /**
   * Get disputes data only
   */
  getDisputesData(filters?: TicketFilters): Observable<{ disputes: Dispute[]; pagination: Pagination }> {
    return this.getDisputes(filters).pipe(
      map(response => response.data)
    );
  }

  /**
   * Resolve dispute with penalty
   */
  resolveWithPenalty(id: string, resolution: string, penaltyAmount: number, penaltyReason: string, notes?: string): Observable<ResolveDisputeResponse> {
    return this.resolveDispute(id, {
      resolution,
      action: 'penalty',
      penaltyAmount,
      penaltyReason,
      notes
    });
  }

  /**
   * Resolve dispute with customer refund
   */
  resolveWithCustomerRefund(id: string, resolution: string, refundAmount?: number, notes?: string): Observable<ResolveDisputeResponse> {
    return this.resolveDispute(id, {
      resolution,
      action: 'refund_customer',
      refundAmount,
      notes
    });
  }

  /**
   * Resolve dispute with no action
   */
  resolveNoAction(id: string, resolution: string, notes?: string): Observable<ResolveDisputeResponse> {
    return this.resolveDispute(id, {
      resolution,
      action: 'no_action',
      notes
    });
  }

  // ============================================
  // HELPER METHODS - STATISTICS
  // ============================================

  /**
   * Get support stats data only
   */
  getStatsData(): Observable<SupportStats> {
    return this.getSupportStats().pipe(
      map(response => response.data)
    );
  }

  /**
   * Get ticket stats summary
   */
  getTicketStatsSummary(): Observable<TicketStats> {
    return this.getTickets({ page: 1, limit: 1 }).pipe(
      map(response => response.data.stats)
    );
  }

  /**
   * Get average resolution time
   */
  getAvgResolutionTime(): Observable<number> {
    return this.getSupportStats().pipe(
      map(response => response.data.avgResolutionHours)
    );
  }
}
