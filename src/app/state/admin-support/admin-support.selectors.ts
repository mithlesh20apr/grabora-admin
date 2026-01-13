// ============================================
// SUPPORT STATE SELECTORS
// Admin Support NgRx Selectors
// ============================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  AdminSupportState,
  selectAllTickets,
  selectTicketEntities,
  selectAllDisputes,
  selectDisputeEntities
} from './admin-support.reducer';
import { TicketStatus, TicketPriority, DisputeStatus } from '../../core/models/support-ticket.model';

// ============================================
// FEATURE SELECTOR
// ============================================

export const selectAdminSupportState = createFeatureSelector<AdminSupportState>('adminSupport');

// ============================================
// SUB-STATE SELECTORS
// ============================================

export const selectTicketsState = createSelector(
  selectAdminSupportState,
  (state) => state.tickets
);

export const selectDisputesState = createSelector(
  selectAdminSupportState,
  (state) => state.disputes
);

// ============================================
// TICKET SELECTORS
// ============================================

export const selectTickets = createSelector(
  selectTicketsState,
  selectAllTickets
);

export const selectTicketEntitiesMap = createSelector(
  selectTicketsState,
  selectTicketEntities
);

export const selectTicketStats = createSelector(
  selectTicketsState,
  (state) => state.stats
);

export const selectTicketPagination = createSelector(
  selectTicketsState,
  (state) => state.pagination
);

export const selectSlaBreachedTickets = createSelector(
  selectTicketsState,
  (state) => state.slaBreachedTickets
);

export const selectTotalBreachedTickets = createSelector(
  selectTicketsState,
  (state) => state.totalBreached
);

export const selectSelectedTicketId = createSelector(
  selectTicketsState,
  (state) => state.selectedTicketId
);

export const selectSelectedTicketReplies = createSelector(
  selectTicketsState,
  (state) => state.selectedTicketReplies
);

export const selectTicketFilters = createSelector(
  selectTicketsState,
  (state) => state.filters
);

export const selectTicketById = (ticketId: string) =>
  createSelector(selectTicketEntitiesMap, (entities) => entities[ticketId]);

export const selectSelectedTicket = createSelector(
  selectTicketEntitiesMap,
  selectSelectedTicketId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

// ============================================
// TICKET COMPUTED SELECTORS
// ============================================

export const selectTicketsByStatus = (status: TicketStatus) =>
  createSelector(selectTickets, (tickets) =>
    (tickets || []).filter((t) => t.status === status)
  );

export const selectOpenTickets = createSelector(
  selectTickets,
  (tickets) => (tickets || []).filter((t) => t.status === 'open')
);

export const selectInProgressTickets = createSelector(
  selectTickets,
  (tickets) => (tickets || []).filter((t) => t.status === 'in_progress')
);

export const selectResolvedTickets = createSelector(
  selectTickets,
  (tickets) => (tickets || []).filter((t) => t.status === 'resolved')
);

export const selectClosedTickets = createSelector(
  selectTickets,
  (tickets) => (tickets || []).filter((t) => t.status === 'closed')
);

export const selectTicketsByPriority = (priority: TicketPriority) =>
  createSelector(selectTickets, (tickets) =>
    (tickets || []).filter((t) => t.priority === priority)
  );

export const selectHighPriorityTickets = createSelector(
  selectTickets,
  (tickets) => (tickets || []).filter((t) => t.priority === 'high' || t.priority === 'critical')
);

export const selectUrgentTickets = createSelector(
  selectTickets,
  (tickets) => (tickets || []).filter((t) => t.priority === 'critical')
);

export const selectUnassignedTickets = createSelector(
  selectTickets,
  (tickets) => (tickets || []).filter((t) => !t.assignedTo)
);

export const selectTicketsBySeller = (sellerId: string) =>
  createSelector(selectTickets, (tickets) =>
    (tickets || []).filter((t) => t.sellerId?._id === sellerId || t.sellerId?.sellerId === sellerId)
  );

export const selectTicketsByAssignee = (assigneeId: string) =>
  createSelector(selectTickets, (tickets) =>
    (tickets || []).filter((t) => t.assignedTo?._id === assigneeId)
  );

export const selectEscalatedTickets = createSelector(
  selectTickets,
  (tickets) => (tickets || []).filter((t) => t.status === 'escalated')
);

export const selectTicketCountByStatus = createSelector(
  selectTickets,
  (tickets) => {
    const counts: { [key: string]: number } = {};
    (tickets || []).forEach((ticket) => {
      counts[ticket.status] = (counts[ticket.status] || 0) + 1;
    });
    return counts;
  }
);

export const selectTicketCountByPriority = createSelector(
  selectTickets,
  (tickets) => {
    const counts: { [key: string]: number } = {};
    (tickets || []).forEach((ticket) => {
      counts[ticket.priority] = (counts[ticket.priority] || 0) + 1;
    });
    return counts;
  }
);

// ============================================
// DISPUTE SELECTORS
// ============================================

export const selectDisputes = createSelector(
  selectDisputesState,
  selectAllDisputes
);

export const selectDisputeEntitiesMap = createSelector(
  selectDisputesState,
  selectDisputeEntities
);

export const selectDisputeStats = createSelector(
  selectDisputesState,
  (state) => state.stats
);

export const selectDisputePagination = createSelector(
  selectDisputesState,
  (state) => state.pagination
);

export const selectSelectedDisputeId = createSelector(
  selectDisputesState,
  (state) => state.selectedDisputeId
);

export const selectDisputeFilters = createSelector(
  selectDisputesState,
  (state) => state.filters
);

export const selectDisputeById = (disputeId: string) =>
  createSelector(selectDisputeEntitiesMap, (entities) => entities[disputeId]);

export const selectSelectedDispute = createSelector(
  selectDisputeEntitiesMap,
  selectSelectedDisputeId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

// ============================================
// DISPUTE COMPUTED SELECTORS
// ============================================

export const selectDisputesByStatus = (status: DisputeStatus) =>
  createSelector(selectDisputes, (disputes) =>
    (disputes || []).filter((d) => d.status === status)
  );

export const selectOpenDisputes = createSelector(
  selectDisputes,
  (disputes) => (disputes || []).filter((d) => d.status === 'open')
);

export const selectPendingDisputes = createSelector(
  selectDisputes,
  (disputes) => (disputes || []).filter((d) => d.status === 'pending')
);

export const selectResolvedDisputes = createSelector(
  selectDisputes,
  (disputes) => (disputes || []).filter((d) => d.status === 'resolved')
);

export const selectEscalatedDisputes = createSelector(
  selectDisputes,
  (disputes) => (disputes || []).filter((d) => d.status === 'escalated')
);

export const selectDisputesBySeller = (sellerId: string) =>
  createSelector(selectDisputes, (disputes) =>
    (disputes || []).filter((d) => d.sellerId?._id === sellerId || d.sellerId?.sellerId === sellerId)
  );

export const selectDisputesByOrder = (orderId: string) =>
  createSelector(selectDisputes, (disputes) =>
    (disputes || []).filter((d) => d.orderId?._id === orderId || d.orderId?.orderNumber === orderId)
  );

export const selectDisputeCountByStatus = createSelector(
  selectDisputes,
  (disputes) => {
    const counts: { [key: string]: number } = {};
    (disputes || []).forEach((dispute) => {
      counts[dispute.status] = (counts[dispute.status] || 0) + 1;
    });
    return counts;
  }
);

export const selectTotalDisputeAmount = createSelector(
  selectDisputes,
  (disputes) => (disputes || []).reduce((sum, d) => sum + (d.amount || 0), 0)
);

export const selectPendingDisputeAmount = createSelector(
  selectOpenDisputes,
  selectPendingDisputes,
  (open, pending) => [...open, ...pending].reduce((sum, d) => sum + (d.amount || 0), 0)
);

// ============================================
// LOADING AND ERROR SELECTORS
// ============================================

export const selectSupportLoading = createSelector(
  selectAdminSupportState,
  (state) => state.loading
);

export const selectSupportError = createSelector(
  selectAdminSupportState,
  (state) => state.error
);

export const selectSupportHasError = createSelector(
  selectAdminSupportState,
  (state) => !!state.error
);

// ============================================
// COMBINED SELECTORS
// ============================================

export const selectSupportOverview = createSelector(
  selectTicketStats,
  selectDisputeStats,
  selectSlaBreachedTickets,
  selectHighPriorityTickets,
  selectOpenDisputes,
  (ticketStats, disputeStats, slaBreached, highPriority, openDisputes) => ({
    ticketStats,
    disputeStats,
    slaBreachedCount: (slaBreached || []).length,
    highPriorityCount: (highPriority || []).length,
    openDisputeCount: (openDisputes || []).length
  })
);

export const selectSellerSupportDetails = (sellerId: string) =>
  createSelector(
    selectTicketsBySeller(sellerId),
    selectDisputesBySeller(sellerId),
    (tickets, disputes) => {
      const safeTickets = tickets || [];
      const safeDisputes = disputes || [];
      return {
        tickets: safeTickets,
        disputes: safeDisputes,
        openTickets: safeTickets.filter((t) => t.status === 'open').length,
        resolvedTickets: safeTickets.filter((t) => t.status === 'resolved').length,
        openDisputes: safeDisputes.filter((d) => d.status === 'open').length,
        resolvedDisputes: safeDisputes.filter((d) => d.status === 'resolved').length,
        totalDisputeAmount: safeDisputes.reduce((sum, d) => sum + (d.amount || 0), 0)
      };
    }
  );

export const selectTicketWithReplies = createSelector(
  selectSelectedTicket,
  selectSelectedTicketReplies,
  (ticket, replies) => ({
    ticket,
    replies,
    replyCount: replies.length
  })
);

// ============================================
// FILTER STATE SELECTORS
// ============================================

export const selectHasActiveTicketFilters = createSelector(
  selectTicketFilters,
  (filters) => Object.keys(filters).some((key) => (filters as any)[key] !== undefined)
);

export const selectHasActiveDisputeFilters = createSelector(
  selectDisputeFilters,
  (filters) => Object.keys(filters).some((key) => (filters as any)[key] !== undefined)
);

// ============================================
// EXPORT INDEX
// ============================================

export * from './admin-support.actions';
