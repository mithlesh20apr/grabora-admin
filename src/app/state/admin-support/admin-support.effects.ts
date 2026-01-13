// ============================================
// SUPPORT STATE EFFECTS
// Admin Support NgRx Effects
// ============================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap, mergeMap } from 'rxjs/operators';
import { AdminSupportService } from '../../core/services/admin-support.service';
import * as SupportActions from './admin-support.actions';

@Injectable()
export class AdminSupportEffects {
  private actions$ = inject(Actions);
  private supportService = inject(AdminSupportService);

  // ============================================
  // TICKET EFFECTS
  // ============================================

  loadTickets$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.loadTickets),
      switchMap(({ filters }) =>
        this.supportService.getTickets(filters).pipe(
          map((response: any) =>
            SupportActions.loadTicketsSuccess({
              tickets: response.data?.tickets || [],
              stats: response.data?.stats || null,
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(SupportActions.loadTicketsFailure({
              error: error?.error?.message || 'Failed to load tickets'
            }))
          )
        )
      )
    )
  );

  loadSlaBreachedTickets$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.loadSlaBreachedTickets),
      switchMap(() =>
        this.supportService.getSlaBreachedTickets().pipe(
          map((response: any) =>
            SupportActions.loadSlaBreachedTicketsSuccess({
              tickets: response.data?.tickets || [],
              totalBreached: response.data?.totalBreached || 0,
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(SupportActions.loadSlaBreachedTicketsFailure({
              error: error?.error?.message || 'Failed to load SLA breached tickets'
            }))
          )
        )
      )
    )
  );

  loadTicketById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.loadTicketById),
      switchMap(({ ticketId }) =>
        this.supportService.getTicketById(ticketId).pipe(
          map((response: any) =>
            SupportActions.loadTicketByIdSuccess({
              ticket: response.data?.ticket || null,
              replies: response.data?.replies || []
            })
          ),
          catchError((error) =>
            of(SupportActions.loadTicketByIdFailure({
              error: error?.error?.message || 'Failed to load ticket details'
            }))
          )
        )
      )
    )
  );

  createTicket$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.createTicket),
      mergeMap(({ data }) =>
        this.supportService.createTicket(data).pipe(
          map((response: any) =>
            SupportActions.createTicketSuccess({
              ticket: response.data?.ticket
            })
          ),
          catchError((error) =>
            of(SupportActions.createTicketFailure({
              error: error?.error?.message || 'Failed to create ticket'
            }))
          )
        )
      )
    )
  );

  assignTicket$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.assignTicket),
      mergeMap(({ ticketId, data }) =>
        this.supportService.assignTicket(ticketId, data).pipe(
          map((response: any) =>
            SupportActions.assignTicketSuccess({
              ticket: response.data?.ticket
            })
          ),
          catchError((error) =>
            of(SupportActions.assignTicketFailure({
              error: error?.error?.message || 'Failed to assign ticket'
            }))
          )
        )
      )
    )
  );

  updateTicketStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.updateTicketStatus),
      mergeMap(({ ticketId, data }) =>
        this.supportService.updateTicketStatus(ticketId, data).pipe(
          map((response: any) =>
            SupportActions.updateTicketStatusSuccess({
              ticket: response.data?.ticket
            })
          ),
          catchError((error) =>
            of(SupportActions.updateTicketStatusFailure({
              error: error?.error?.message || 'Failed to update ticket status'
            }))
          )
        )
      )
    )
  );

  replyToTicket$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.replyToTicket),
      mergeMap(({ ticketId, data }) =>
        this.supportService.replyToTicket(ticketId, data).pipe(
          map((response: any) =>
            SupportActions.replyToTicketSuccess({
              ticketId,
              reply: response.data?.reply
            })
          ),
          catchError((error) =>
            of(SupportActions.replyToTicketFailure({
              error: error?.error?.message || 'Failed to reply to ticket'
            }))
          )
        )
      )
    )
  );

  escalateTicket$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.escalateTicket),
      mergeMap(({ ticketId, data }) =>
        this.supportService.escalateTicket(ticketId, data).pipe(
          map((response: any) =>
            SupportActions.escalateTicketSuccess({
              ticket: response.data?.ticket
            })
          ),
          catchError((error) =>
            of(SupportActions.escalateTicketFailure({
              error: error?.error?.message || 'Failed to escalate ticket'
            }))
          )
        )
      )
    )
  );

  // ============================================
  // DISPUTE EFFECTS
  // ============================================

  loadDisputes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.loadDisputes),
      switchMap(({ filters }) =>
        this.supportService.getDisputes(filters).pipe(
          map((response: any) =>
            SupportActions.loadDisputesSuccess({
              disputes: response.data?.disputes || [],
              stats: response.data?.stats || null,
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(SupportActions.loadDisputesFailure({
              error: error?.error?.message || 'Failed to load disputes'
            }))
          )
        )
      )
    )
  );

  loadDisputeById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.loadDisputeById),
      switchMap(({ disputeId }) =>
        this.supportService.getDisputeById(disputeId).pipe(
          map((response: any) =>
            SupportActions.loadDisputeByIdSuccess({
              dispute: response.data?.dispute || null
            })
          ),
          catchError((error) =>
            of(SupportActions.loadDisputeByIdFailure({
              error: error?.error?.message || 'Failed to load dispute details'
            }))
          )
        )
      )
    )
  );

  resolveDispute$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.resolveDispute),
      mergeMap(({ disputeId, data }) =>
        this.supportService.resolveDispute(disputeId, data).pipe(
          map((response: any) =>
            SupportActions.resolveDisputeSuccess({
              dispute: response.data?.dispute
            })
          ),
          catchError((error) =>
            of(SupportActions.resolveDisputeFailure({
              error: error?.error?.message || 'Failed to resolve dispute'
            }))
          )
        )
      )
    )
  );
}
