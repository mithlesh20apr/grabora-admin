import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SupportState } from './support.reducer';

export const selectSupportState = createFeatureSelector<SupportState>('support');

// Stats selectors
export const selectStats = createSelector(
  selectSupportState,
  (state) => state.stats
);

export const selectStatsLoading = createSelector(
  selectSupportState,
  (state) => state.statsLoading
);

// Tickets selectors
export const selectAllTickets = createSelector(
  selectSupportState,
  (state) => state.tickets
);

export const selectTicketsLoading = createSelector(
  selectSupportState,
  (state) => state.loading
);

export const selectPagination = createSelector(
  selectSupportState,
  (state) => state.pagination
);

export const selectFilters = createSelector(
  selectSupportState,
  (state) => state.filters
);

// Current ticket selectors
export const selectCurrentTicket = createSelector(
  selectSupportState,
  (state) => state.currentTicket
);

export const selectTicketLoading = createSelector(
  selectSupportState,
  (state) => state.ticketLoading
);

export const selectCurrentTicketLoading = createSelector(
  selectSupportState,
  (state) => state.ticketLoading
);

export const selectReplying = createSelector(
  selectSupportState,
  (state) => state.replying
);

// Error selector
export const selectError = createSelector(
  selectSupportState,
  (state) => state.error
);

// Derived selectors
export const selectOpenTicketsCount = createSelector(
  selectStats,
  (stats) => stats?.byStatus?.open ?? 0
);

export const selectUrgentTicketsCount = createSelector(
  selectStats,
  (stats) => stats?.byPriority?.urgent ?? 0
);

export const selectWaitingAdminCount = createSelector(
  selectStats,
  (stats) => stats?.byStatus?.waiting_admin ?? 0
);

export const selectTodayStats = createSelector(
  selectStats,
  (stats) => ({
    newTickets: stats?.todayTickets ?? 0,
    avgResponseTimeMs: stats?.avgResponseTimeMs ?? 0
  })
);

// Select tickets by status
export const selectTicketsByStatus = (status: string) => createSelector(
  selectAllTickets,
  (tickets) => (tickets || []).filter(t => t.status === status)
);

// Select tickets by priority
export const selectTicketsByPriority = (priority: string) => createSelector(
  selectAllTickets,
  (tickets) => (tickets || []).filter(t => t.priority === priority)
);
