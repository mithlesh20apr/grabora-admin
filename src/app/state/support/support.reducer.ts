import { createReducer, on } from '@ngrx/store';
import { Ticket, TicketStats, TicketListParams } from '../../core/models/support.model';
import * as SupportActions from './support.actions';

export interface SupportState {
  tickets: Ticket[];
  currentTicket: Ticket | null;
  stats: TicketStats | null;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } | null;
  filters: TicketListParams;
  loading: boolean;
  statsLoading: boolean;
  ticketLoading: boolean;
  replying: boolean;
  error: string | null;
}

export const initialState: SupportState = {
  tickets: [],
  currentTicket: null,
  stats: null,
  pagination: null,
  filters: {
    page: 1,
    limit: 20,
    status: 'all',
    priority: 'all',
    category: 'all',
    sort: '-lastActivityAt'
  },
  loading: false,
  statsLoading: false,
  ticketLoading: false,
  replying: false,
  error: null
};

export const supportReducer = createReducer(
  initialState,

  // Dashboard Stats
  on(SupportActions.loadDashboardStats, (state) => ({
    ...state,
    statsLoading: true,
    error: null
  })),
  on(SupportActions.loadDashboardStatsSuccess, (state, { stats }) => ({
    ...state,
    stats,
    statsLoading: false
  })),
  on(SupportActions.loadDashboardStatsFailure, (state, { error }) => ({
    ...state,
    statsLoading: false,
    error
  })),

  // Load Tickets
  on(SupportActions.loadTickets, (state, { params }) => ({
    ...state,
    loading: true,
    filters: { ...state.filters, ...params },
    error: null
  })),
  on(SupportActions.loadTicketsSuccess, (state, { response }) => ({
    ...state,
    tickets: response.tickets,
    pagination: response.meta,
    loading: false
  })),
  on(SupportActions.loadTicketsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Load Single Ticket
  on(SupportActions.loadTicketById, (state) => ({
    ...state,
    ticketLoading: true,
    error: null
  })),
  on(SupportActions.loadTicketByIdSuccess, (state, { ticket }) => ({
    ...state,
    currentTicket: ticket,
    ticketLoading: false
  })),
  on(SupportActions.loadTicketByIdFailure, (state, { error }) => ({
    ...state,
    ticketLoading: false,
    error
  })),

  // Reply to Ticket
  on(SupportActions.replyToTicket, (state) => ({
    ...state,
    replying: true,
    error: null
  })),
  on(SupportActions.replyToTicketSuccess, (state, { ticket }) => ({
    ...state,
    currentTicket: ticket,
    tickets: state.tickets.map(t => t._id === ticket._id ? ticket : t),
    replying: false
  })),
  on(SupportActions.replyToTicketFailure, (state, { error }) => ({
    ...state,
    replying: false,
    error
  })),

  // Assign Ticket
  on(SupportActions.assignTicketSuccess, (state, { ticket }) => ({
    ...state,
    currentTicket: state.currentTicket?._id === ticket._id ? ticket : state.currentTicket,
    tickets: state.tickets.map(t => t._id === ticket._id ? ticket : t)
  })),

  // Update Status
  on(SupportActions.updateTicketStatusSuccess, (state, { ticket }) => ({
    ...state,
    currentTicket: state.currentTicket?._id === ticket._id ? ticket : state.currentTicket,
    tickets: state.tickets.map(t => t._id === ticket._id ? ticket : t)
  })),

  // Update Priority
  on(SupportActions.updateTicketPrioritySuccess, (state, { ticket }) => ({
    ...state,
    currentTicket: state.currentTicket?._id === ticket._id ? ticket : state.currentTicket,
    tickets: state.tickets.map(t => t._id === ticket._id ? ticket : t)
  })),

  // Mark as Read
  on(SupportActions.markTicketAsReadSuccess, (state, { ticket }) => ({
    ...state,
    currentTicket: state.currentTicket?._id === ticket._id ? ticket : state.currentTicket,
    tickets: state.tickets.map(t => t._id === ticket._id ? ticket : t)
  })),

  // Clear Current Ticket
  on(SupportActions.clearCurrentTicket, (state) => ({
    ...state,
    currentTicket: null
  })),

  // Set Filters
  on(SupportActions.setFilters, (state, { params }) => ({
    ...state,
    filters: { ...state.filters, ...params }
  })),

  // Clear State
  on(SupportActions.clearSupportState, () => initialState)
);
