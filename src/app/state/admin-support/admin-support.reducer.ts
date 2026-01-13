// ============================================
// SUPPORT STATE REDUCER
// Admin Support NgRx Reducer
// ============================================

import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import {
  SupportTicket,
  Dispute,
  TicketFilters,
  DisputeFilters,
  TicketStats,
  DisputeStats,
  TicketReply,
  Pagination
} from '../../core/models/support-ticket.model';
import * as SupportActions from './admin-support.actions';

// ============================================
// TICKET STATE
// ============================================

export interface TicketState extends EntityState<SupportTicket> {
  stats: TicketStats | null;
  slaBreachedTickets: SupportTicket[];
  totalBreached: number;
  selectedTicketId: string | null;
  selectedTicketReplies: TicketReply[];
  filters: TicketFilters;
  pagination: Pagination | null;
}

export const ticketAdapter: EntityAdapter<SupportTicket> = createEntityAdapter<SupportTicket>({
  selectId: (ticket: SupportTicket) => ticket._id || ticket.id || ticket.ticketId,
  sortComparer: (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
});

export const initialTicketState: TicketState = ticketAdapter.getInitialState({
  stats: null,
  slaBreachedTickets: [],
  totalBreached: 0,
  selectedTicketId: null,
  selectedTicketReplies: [],
  filters: {},
  pagination: null
});

// ============================================
// DISPUTE STATE
// ============================================

export interface DisputeState extends EntityState<Dispute> {
  stats: DisputeStats | null;
  selectedDisputeId: string | null;
  filters: DisputeFilters;
  pagination: Pagination | null;
}

export const disputeAdapter: EntityAdapter<Dispute> = createEntityAdapter<Dispute>({
  selectId: (dispute: Dispute) => dispute._id || dispute.id || '',
  sortComparer: (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
});

export const initialDisputeState: DisputeState = disputeAdapter.getInitialState({
  stats: null,
  selectedDisputeId: null,
  filters: {},
  pagination: null
});

// ============================================
// COMBINED SUPPORT STATE
// ============================================

export interface AdminSupportState {
  tickets: TicketState;
  disputes: DisputeState;
  loading: boolean;
  error: string | null;
}

export const initialAdminSupportState: AdminSupportState = {
  tickets: initialTicketState,
  disputes: initialDisputeState,
  loading: false,
  error: null
};

// ============================================
// REDUCER
// ============================================

export const adminSupportReducer = createReducer(
  initialAdminSupportState,

  // ----------------------------------------
  // LOAD TICKETS
  // ----------------------------------------
  on(SupportActions.loadTickets, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.loadTicketsSuccess, (state, { tickets, stats, pagination }) => ({
    ...state,
    tickets: ticketAdapter.setAll(tickets, {
      ...state.tickets,
      stats,
      pagination
    }),
    loading: false
  })),

  on(SupportActions.loadTicketsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD SLA BREACHED TICKETS
  // ----------------------------------------
  on(SupportActions.loadSlaBreachedTickets, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.loadSlaBreachedTicketsSuccess, (state, { tickets, totalBreached }) => ({
    ...state,
    tickets: {
      ...state.tickets,
      slaBreachedTickets: tickets,
      totalBreached
    },
    loading: false
  })),

  on(SupportActions.loadSlaBreachedTicketsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD TICKET BY ID
  // ----------------------------------------
  on(SupportActions.loadTicketById, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.loadTicketByIdSuccess, (state, { ticket, replies }) => ({
    ...state,
    tickets: ticketAdapter.upsertOne(ticket, {
      ...state.tickets,
      selectedTicketReplies: replies
    }),
    loading: false
  })),

  on(SupportActions.loadTicketByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // CREATE TICKET
  // ----------------------------------------
  on(SupportActions.createTicket, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.createTicketSuccess, (state, { ticket }) => ({
    ...state,
    tickets: ticketAdapter.addOne(ticket, state.tickets),
    loading: false
  })),

  on(SupportActions.createTicketFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // ASSIGN TICKET
  // ----------------------------------------
  on(SupportActions.assignTicket, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.assignTicketSuccess, (state, { ticket }) => ({
    ...state,
    tickets: ticketAdapter.updateOne(
      {
        id: ticket._id || ticket.id || ticket.ticketId,
        changes: ticket
      },
      state.tickets
    ),
    loading: false
  })),

  on(SupportActions.assignTicketFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // UPDATE TICKET STATUS
  // ----------------------------------------
  on(SupportActions.updateTicketStatus, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.updateTicketStatusSuccess, (state, { ticket }) => ({
    ...state,
    tickets: ticketAdapter.updateOne(
      {
        id: ticket._id || ticket.id || ticket.ticketId,
        changes: ticket
      },
      state.tickets
    ),
    loading: false
  })),

  on(SupportActions.updateTicketStatusFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // REPLY TO TICKET
  // ----------------------------------------
  on(SupportActions.replyToTicket, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.replyToTicketSuccess, (state, { ticketId, reply }) => ({
    ...state,
    tickets: {
      ...state.tickets,
      selectedTicketReplies: [...state.tickets.selectedTicketReplies, reply]
    },
    loading: false
  })),

  on(SupportActions.replyToTicketFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // ESCALATE TICKET
  // ----------------------------------------
  on(SupportActions.escalateTicket, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.escalateTicketSuccess, (state, { ticket }) => ({
    ...state,
    tickets: ticketAdapter.updateOne(
      {
        id: ticket._id || ticket.id || ticket.ticketId,
        changes: ticket
      },
      state.tickets
    ),
    loading: false
  })),

  on(SupportActions.escalateTicketFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD DISPUTES
  // ----------------------------------------
  on(SupportActions.loadDisputes, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.loadDisputesSuccess, (state, { disputes, stats, pagination }) => ({
    ...state,
    disputes: disputeAdapter.setAll(disputes, {
      ...state.disputes,
      stats,
      pagination
    }),
    loading: false
  })),

  on(SupportActions.loadDisputesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // LOAD DISPUTE BY ID
  // ----------------------------------------
  on(SupportActions.loadDisputeById, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.loadDisputeByIdSuccess, (state, { dispute }) => ({
    ...state,
    disputes: disputeAdapter.upsertOne(dispute, state.disputes),
    loading: false
  })),

  on(SupportActions.loadDisputeByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // RESOLVE DISPUTE
  // ----------------------------------------
  on(SupportActions.resolveDispute, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(SupportActions.resolveDisputeSuccess, (state, { dispute }) => ({
    ...state,
    disputes: disputeAdapter.updateOne(
      {
        id: dispute._id || dispute.id || '',
        changes: dispute
      },
      state.disputes
    ),
    loading: false
  })),

  on(SupportActions.resolveDisputeFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // ----------------------------------------
  // SET SELECTED
  // ----------------------------------------
  on(SupportActions.setSelectedTicket, (state, { ticketId }) => ({
    ...state,
    tickets: {
      ...state.tickets,
      selectedTicketId: ticketId
    }
  })),

  on(SupportActions.setSelectedDispute, (state, { disputeId }) => ({
    ...state,
    disputes: {
      ...state.disputes,
      selectedDisputeId: disputeId
    }
  })),

  // ----------------------------------------
  // SET FILTERS
  // ----------------------------------------
  on(SupportActions.setTicketFilters, (state, { filters }) => ({
    ...state,
    tickets: {
      ...state.tickets,
      filters
    }
  })),

  on(SupportActions.setDisputeFilters, (state, { filters }) => ({
    ...state,
    disputes: {
      ...state.disputes,
      filters
    }
  })),

  on(SupportActions.clearSupportFilters, (state) => ({
    ...state,
    tickets: {
      ...state.tickets,
      filters: {}
    },
    disputes: {
      ...state.disputes,
      filters: {}
    }
  })),

  // ----------------------------------------
  // CLEAR STATE
  // ----------------------------------------
  on(SupportActions.clearSupportState, () => initialAdminSupportState),

  on(SupportActions.clearSupportError, (state) => ({
    ...state,
    error: null
  }))
);

// ============================================
// ADAPTER SELECTORS
// ============================================

export const {
  selectIds: selectTicketIds,
  selectEntities: selectTicketEntities,
  selectAll: selectAllTickets,
  selectTotal: selectTotalTickets
} = ticketAdapter.getSelectors();

export const {
  selectIds: selectDisputeIds,
  selectEntities: selectDisputeEntities,
  selectAll: selectAllDisputes,
  selectTotal: selectTotalDisputes
} = disputeAdapter.getSelectors();
