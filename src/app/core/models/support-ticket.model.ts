// ============================================
// SUPPORT & DISPUTES MODELS
// Admin Support Module - Part 7
// ============================================

import { Pagination, ApiResponse, SellerReference } from './seller.model';
export type { Pagination };

// Support Ticket Types
export type TicketStatus = 'open' | 'pending' | 'in_progress' | 'resolved' | 'closed' | 'escalated';
export type TicketPriority = 'critical' | 'high' | 'medium' | 'low';
export type TicketType = 'refund_claim' | 'order_cancellation' | 'product_issue' | 'shipping_issue' | 'payment_issue' | 'commission_dispute' | 'general_inquiry' | 'other';
export type DisputeAction = 'refund_customer' | 'refund_seller' | 'split_refund' | 'no_action' | 'penalty';

// Order Reference
export interface OrderReference {
  _id?: string;
  orderNumber: string;
  totalAmount?: number;
}

// User Reference
export interface UserReference {
  _id?: string;
  fullName: string;
  email: string;
  phone?: string;
}

// Admin Reference
export interface AdminReference {
  _id?: string;
  name: string;
  email: string;
}

// Ticket SLA Status
export interface TicketSlaStatus {
  breached: boolean;
  remainingHours?: number;
  breachHours?: number;
  slaHours?: number;
}

// Ticket Message
export interface TicketMessage {
  _id?: string;
  message: string;
  sender: 'admin' | 'seller' | 'customer' | 'system';
  senderInfo?: {
    name: string;
    email?: string;
  };
  isInternal: boolean;
  attachments?: string[];
  createdAt: string;
}

// Support Ticket Interface
export interface SupportTicket {
  _id: string;
  id?: string; // Alias for _id
  ticketId: string;
  subject: string;
  description?: string;
  type: TicketType;
  priority: TicketPriority;
  status: TicketStatus;
  sellerId?: SellerReference;
  userId?: UserReference;
  orderId?: OrderReference;
  assignedTo?: AdminReference;
  slaStatus: TicketSlaStatus;
  messages?: TicketMessage[];
  resolution?: string;
  internalNotes?: string;
  escalatedAt?: string;
  escalatedTo?: AdminReference;
  resolvedAt?: string;
  closedAt?: string;
  lastResponseAt?: string;
  createdAt: string;
  updatedAt?: string;
}

// Ticket Summary (for lists)
export interface TicketSummary {
  _id: string;
  ticketId: string;
  subject: string;
  type: TicketType;
  priority: TicketPriority;
  status: TicketStatus;
  sellerId?: SellerReference;
  orderId?: OrderReference;
  slaStatus: TicketSlaStatus;
  createdAt: string;
}

// Ticket Stats
export interface TicketStats {
  open: number;
  pending: number;
  in_progress: number;
  resolved: number;
  closed?: number;
  escalated?: number;
}

// Dispute Interface - standalone interface for disputes
export interface Dispute {
  _id: string;
  id?: string; // Alias for _id
  disputeId: string;
  disputeType: 'commission_dispute' | 'refund_dispute' | 'order_dispute' | 'payment_dispute';
  type?: TicketType;
  subject?: string;
  description?: string;
  priority?: TicketPriority;
  status: TicketStatus;
  sellerId?: SellerReference;
  userId?: UserReference;
  orderId?: OrderReference;
  claimAmount?: number;
  amount?: number; // Alias for claimAmount
  resolution?: DisputeResolution;
  assignedTo?: AdminReference;
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
}

// Dispute Resolution
export interface DisputeResolution {
  action: DisputeAction;
  penaltyAmount?: number;
  penaltyReason?: string;
  refundAmount?: number;
  notes?: string;
  walletDeducted?: boolean;
  resolvedAt: string;
  resolvedBy?: AdminReference;
}

// Support Stats
export interface SupportStats {
  period: string;
  total: number;
  byStatus: TicketStats;
  byPriority: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  byType: {
    [key: string]: number;
  };
  avgResolutionHours: number;
  periodTickets: number;
  resolvedPeriod: number;
}

// Dispute Status Type - lowercase to match TicketStatus
export type DisputeStatus = 'open' | 'pending' | 'in_progress' | 'resolved' | 'escalated' | 'closed';

// Dispute Filters
export interface DisputeFilters {
  page?: number;
  limit?: number;
  status?: DisputeStatus | TicketStatus;
  priority?: TicketPriority;
  sellerId?: string;
  orderId?: string;
  sortBy?: string;
  sortOrder?: number;
}

// Dispute Stats
export interface DisputeStats {
  total: number;
  open: number;
  pending: number;
  resolved: number;
  escalated: number;
  totalAmount?: number;
}

// Ticket Reply Interface
export interface TicketReply {
  _id?: string;
  id?: string;
  ticketId: string;
  message: string;
  sender: 'admin' | 'seller' | 'customer' | 'system';
  senderInfo?: {
    name: string;
    email?: string;
  };
  isInternal?: boolean;
  attachments?: string[];
  createdAt: string;
}

// Alias for TicketReply
export interface ReplyToTicketRequest {
  message: string;
  isInternal?: boolean;
  attachments?: string[];
}

// ============================================
// REQUEST DTOs
// ============================================

// Ticket List Filters
export interface TicketFilters {
  page?: number;
  limit?: number;
  status?: TicketStatus;
  priority?: TicketPriority;
  type?: TicketType;
  sellerId?: string;
  userId?: string;
  search?: string;
  slaBreached?: boolean;
  sortBy?: string;
  sortOrder?: number;
}

// Create Ticket Request
export interface CreateTicketRequest {
  sellerId?: string;
  userId?: string;
  orderId?: string;
  type: TicketType;
  subject: string;
  description: string;
  priority: TicketPriority;
}

// Assign Ticket Request
export interface AssignTicketRequest {
  assignedTo: string;
}

// Update Ticket Status Request
export interface UpdateTicketStatusRequest {
  status: TicketStatus;
  resolution?: string;
  internalNotes?: string;
}

// Reply to Ticket Request
export interface ReplyTicketRequest {
  message: string;
  isInternal?: boolean;
  attachments?: string[];
}

// Escalate Ticket Request
export interface EscalateTicketRequest {
  reason: string;
  escalateTo: string;
}

// Resolve Dispute Request
export interface ResolveDisputeRequest {
  resolution: string;
  action: DisputeAction;
  penaltyAmount?: number;
  penaltyReason?: string;
  refundAmount?: number;
  notes?: string;
}

// ============================================
// RESPONSE INTERFACES
// ============================================

// Tickets List Response Data
export interface TicketsListData {
  tickets: TicketSummary[];
  stats: TicketStats;
  pagination: Pagination;
}

// SLA Breached Tickets Response Data
export interface SlaBreachedTicketsData {
  tickets: TicketSummary[];
  total: number;
}

// Single Ticket Response Data
export interface TicketDetailData {
  ticket: SupportTicket;
}

// Create Ticket Response Data
export interface CreateTicketData {
  ticket: {
    ticketId: string;
    status: TicketStatus;
    priority: TicketPriority;
  };
}

// Assign Ticket Response Data
export interface AssignTicketData {
  ticket: {
    assignedTo: AdminReference;
  };
}

// Update Status Response Data
export interface UpdateStatusData {
  ticket: {
    status: TicketStatus;
    resolvedAt?: string;
  };
}

// Reply Ticket Response Data
export interface ReplyTicketData {
  ticket: {
    messages: TicketMessage[];
    lastResponseAt: string;
  };
}

// Escalate Ticket Response Data
export interface EscalateTicketData {
  ticket: {
    status: TicketStatus;
    priority: TicketPriority;
    escalatedAt: string;
  };
}

// Disputes List Response Data
export interface DisputesListData {
  disputes: Dispute[];
  pagination: Pagination;
}

// Resolve Dispute Response Data
export interface ResolveDisputeData {
  ticket: {
    status: TicketStatus;
  };
  resolution: DisputeResolution;
}

// Support Stats Response Data
export interface SupportStatsData extends SupportStats {}

// ============================================
// TYPE ALIASES FOR RESPONSES
// ============================================

export type TicketsListResponse = ApiResponse<TicketsListData>;
export type SlaBreachedResponse = ApiResponse<SlaBreachedTicketsData>;
export type TicketDetailResponse = ApiResponse<TicketDetailData>;
export type CreateTicketResponse = ApiResponse<CreateTicketData>;
export type AssignTicketResponse = ApiResponse<AssignTicketData>;
export type UpdateTicketResponse = ApiResponse<UpdateStatusData>;
export type ReplyTicketResponse = ApiResponse<ReplyTicketData>;
export type EscalateTicketResponse = ApiResponse<EscalateTicketData>;
export type DisputesListResponse = ApiResponse<DisputesListData>;
export type ResolveDisputeResponse = ApiResponse<ResolveDisputeData>;
export type SupportStatsResponse = ApiResponse<SupportStatsData>;
