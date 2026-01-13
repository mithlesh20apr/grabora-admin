// ============================================
// SUPPORT STATE ACTIONS
// Admin Support NgRx Actions
// ============================================

import { createAction, props } from '@ngrx/store';
import {
  SupportTicket,
  Dispute,
  TicketStatus,
  TicketPriority,
  TicketFilters,
  DisputeFilters,
  CreateTicketRequest,
  AssignTicketRequest,
  UpdateTicketStatusRequest,
  ReplyToTicketRequest,
  EscalateTicketRequest,
  ResolveDisputeRequest,
  TicketStats,
  DisputeStats,
  TicketReply,
  Pagination
} from '../../core/models/support-ticket.model';

// ============================================
// LOAD TICKETS
// ============================================

export const loadTickets = createAction(
  '[Admin Support] Load Tickets',
  props<{ filters?: TicketFilters }>()
);

export const loadTicketsSuccess = createAction(
  '[Admin Support] Load Tickets Success',
  props<{ tickets: SupportTicket[]; stats: TicketStats; pagination: Pagination }>()
);

export const loadTicketsFailure = createAction(
  '[Admin Support] Load Tickets Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD SLA BREACHED TICKETS
// ============================================

export const loadSlaBreachedTickets = createAction(
  '[Admin Support] Load SLA Breached Tickets'
);

export const loadSlaBreachedTicketsSuccess = createAction(
  '[Admin Support] Load SLA Breached Tickets Success',
  props<{ tickets: SupportTicket[]; totalBreached: number; pagination: Pagination }>()
);

export const loadSlaBreachedTicketsFailure = createAction(
  '[Admin Support] Load SLA Breached Tickets Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD TICKET BY ID
// ============================================

export const loadTicketById = createAction(
  '[Admin Support] Load Ticket By ID',
  props<{ ticketId: string }>()
);

export const loadTicketByIdSuccess = createAction(
  '[Admin Support] Load Ticket By ID Success',
  props<{ ticket: SupportTicket; replies: TicketReply[] }>()
);

export const loadTicketByIdFailure = createAction(
  '[Admin Support] Load Ticket By ID Failure',
  props<{ error: string }>()
);

// ============================================
// CREATE TICKET
// ============================================

export const createTicket = createAction(
  '[Admin Support] Create Ticket',
  props<{ data: CreateTicketRequest }>()
);

export const createTicketSuccess = createAction(
  '[Admin Support] Create Ticket Success',
  props<{ ticket: SupportTicket }>()
);

export const createTicketFailure = createAction(
  '[Admin Support] Create Ticket Failure',
  props<{ error: string }>()
);

// ============================================
// ASSIGN TICKET
// ============================================

export const assignTicket = createAction(
  '[Admin Support] Assign Ticket',
  props<{ ticketId: string; data: AssignTicketRequest }>()
);

export const assignTicketSuccess = createAction(
  '[Admin Support] Assign Ticket Success',
  props<{ ticket: SupportTicket }>()
);

export const assignTicketFailure = createAction(
  '[Admin Support] Assign Ticket Failure',
  props<{ error: string }>()
);

// ============================================
// UPDATE TICKET STATUS
// ============================================

export const updateTicketStatus = createAction(
  '[Admin Support] Update Ticket Status',
  props<{ ticketId: string; data: UpdateTicketStatusRequest }>()
);

export const updateTicketStatusSuccess = createAction(
  '[Admin Support] Update Ticket Status Success',
  props<{ ticket: SupportTicket }>()
);

export const updateTicketStatusFailure = createAction(
  '[Admin Support] Update Ticket Status Failure',
  props<{ error: string }>()
);

// ============================================
// REPLY TO TICKET
// ============================================

export const replyToTicket = createAction(
  '[Admin Support] Reply To Ticket',
  props<{ ticketId: string; data: ReplyToTicketRequest }>()
);

export const replyToTicketSuccess = createAction(
  '[Admin Support] Reply To Ticket Success',
  props<{ ticketId: string; reply: TicketReply }>()
);

export const replyToTicketFailure = createAction(
  '[Admin Support] Reply To Ticket Failure',
  props<{ error: string }>()
);

// ============================================
// ESCALATE TICKET
// ============================================

export const escalateTicket = createAction(
  '[Admin Support] Escalate Ticket',
  props<{ ticketId: string; data: EscalateTicketRequest }>()
);

export const escalateTicketSuccess = createAction(
  '[Admin Support] Escalate Ticket Success',
  props<{ ticket: SupportTicket }>()
);

export const escalateTicketFailure = createAction(
  '[Admin Support] Escalate Ticket Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD DISPUTES
// ============================================

export const loadDisputes = createAction(
  '[Admin Support] Load Disputes',
  props<{ filters?: DisputeFilters }>()
);

export const loadDisputesSuccess = createAction(
  '[Admin Support] Load Disputes Success',
  props<{ disputes: Dispute[]; stats: DisputeStats; pagination: Pagination }>()
);

export const loadDisputesFailure = createAction(
  '[Admin Support] Load Disputes Failure',
  props<{ error: string }>()
);

// ============================================
// LOAD DISPUTE BY ID
// ============================================

export const loadDisputeById = createAction(
  '[Admin Support] Load Dispute By ID',
  props<{ disputeId: string }>()
);

export const loadDisputeByIdSuccess = createAction(
  '[Admin Support] Load Dispute By ID Success',
  props<{ dispute: Dispute }>()
);

export const loadDisputeByIdFailure = createAction(
  '[Admin Support] Load Dispute By ID Failure',
  props<{ error: string }>()
);

// ============================================
// RESOLVE DISPUTE
// ============================================

export const resolveDispute = createAction(
  '[Admin Support] Resolve Dispute',
  props<{ disputeId: string; data: ResolveDisputeRequest }>()
);

export const resolveDisputeSuccess = createAction(
  '[Admin Support] Resolve Dispute Success',
  props<{ dispute: Dispute }>()
);

export const resolveDisputeFailure = createAction(
  '[Admin Support] Resolve Dispute Failure',
  props<{ error: string }>()
);

// ============================================
// SET SELECTED
// ============================================

export const setSelectedTicket = createAction(
  '[Admin Support] Set Selected Ticket',
  props<{ ticketId: string | null }>()
);

export const setSelectedDispute = createAction(
  '[Admin Support] Set Selected Dispute',
  props<{ disputeId: string | null }>()
);

// ============================================
// SET FILTERS
// ============================================

export const setTicketFilters = createAction(
  '[Admin Support] Set Ticket Filters',
  props<{ filters: TicketFilters }>()
);

export const setDisputeFilters = createAction(
  '[Admin Support] Set Dispute Filters',
  props<{ filters: DisputeFilters }>()
);

export const clearSupportFilters = createAction(
  '[Admin Support] Clear Filters'
);

// ============================================
// CLEAR STATE
// ============================================

export const clearSupportState = createAction(
  '[Admin Support] Clear State'
);

export const clearSupportError = createAction(
  '[Admin Support] Clear Error'
);
