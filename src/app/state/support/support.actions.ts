import { createAction, props } from '@ngrx/store';
import {
  Ticket,
  TicketStats,
  TicketListParams,
  TicketListResponse,
  CreateReplyPayload,
  AssignTicketPayload,
  UpdateStatusPayload,
  UpdatePriorityPayload
} from '../../core/models/support.model';

// Dashboard Stats
export const loadDashboardStats = createAction('[Support] Load Dashboard Stats');
export const loadDashboardStatsSuccess = createAction(
  '[Support] Load Dashboard Stats Success',
  props<{ stats: TicketStats }>()
);
export const loadDashboardStatsFailure = createAction(
  '[Support] Load Dashboard Stats Failure',
  props<{ error: string }>()
);

// Load Tickets
export const loadTickets = createAction(
  '[Support] Load Tickets',
  props<{ params: TicketListParams }>()
);
export const loadTicketsSuccess = createAction(
  '[Support] Load Tickets Success',
  props<{ response: TicketListResponse }>()
);
export const loadTicketsFailure = createAction(
  '[Support] Load Tickets Failure',
  props<{ error: string }>()
);

// Load Single Ticket
export const loadTicketById = createAction(
  '[Support] Load Ticket By Id',
  props<{ id: string }>()
);
export const loadTicketByIdSuccess = createAction(
  '[Support] Load Ticket By Id Success',
  props<{ ticket: Ticket }>()
);
export const loadTicketByIdFailure = createAction(
  '[Support] Load Ticket By Id Failure',
  props<{ error: string }>()
);

// Reply to Ticket
export const replyToTicket = createAction(
  '[Support] Reply To Ticket',
  props<{ ticketId: string; payload: CreateReplyPayload }>()
);
export const replyToTicketSuccess = createAction(
  '[Support] Reply To Ticket Success',
  props<{ ticket: Ticket }>()
);
export const replyToTicketFailure = createAction(
  '[Support] Reply To Ticket Failure',
  props<{ error: string }>()
);

// Assign Ticket
export const assignTicket = createAction(
  '[Support] Assign Ticket',
  props<{ ticketId: string; payload: AssignTicketPayload }>()
);
export const assignTicketSuccess = createAction(
  '[Support] Assign Ticket Success',
  props<{ ticket: Ticket }>()
);
export const assignTicketFailure = createAction(
  '[Support] Assign Ticket Failure',
  props<{ error: string }>()
);

// Update Status
export const updateTicketStatus = createAction(
  '[Support] Update Ticket Status',
  props<{ ticketId: string; payload: UpdateStatusPayload }>()
);
export const updateTicketStatusSuccess = createAction(
  '[Support] Update Ticket Status Success',
  props<{ ticket: Ticket }>()
);
export const updateTicketStatusFailure = createAction(
  '[Support] Update Ticket Status Failure',
  props<{ error: string }>()
);

// Update Priority
export const updateTicketPriority = createAction(
  '[Support] Update Ticket Priority',
  props<{ ticketId: string; payload: UpdatePriorityPayload }>()
);
export const updateTicketPrioritySuccess = createAction(
  '[Support] Update Ticket Priority Success',
  props<{ ticket: Ticket }>()
);
export const updateTicketPriorityFailure = createAction(
  '[Support] Update Ticket Priority Failure',
  props<{ error: string }>()
);

// Mark as Read
export const markTicketAsRead = createAction(
  '[Support] Mark Ticket As Read',
  props<{ ticketId: string }>()
);
export const markTicketAsReadSuccess = createAction(
  '[Support] Mark Ticket As Read Success',
  props<{ ticket: Ticket }>()
);

// Clear Current Ticket
export const clearCurrentTicket = createAction('[Support] Clear Current Ticket');

// Set Filters
export const setFilters = createAction(
  '[Support] Set Filters',
  props<{ params: TicketListParams }>()
);

// Clear State
export const clearSupportState = createAction('[Support] Clear State');
