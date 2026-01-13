import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { SupportService } from '../../core/services/support.service';
import * as SupportActions from './support.actions';

@Injectable()
export class SupportEffects {
  private actions$ = inject(Actions);
  private supportService = inject(SupportService);

  loadDashboardStats$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.loadDashboardStats),
      switchMap(() =>
        this.supportService.getDashboardStats().pipe(
          map(stats => SupportActions.loadDashboardStatsSuccess({ stats })),
          catchError(error => of(SupportActions.loadDashboardStatsFailure({ 
            error: error.error?.message || 'Failed to load dashboard stats' 
          })))
        )
      )
    )
  );

  loadTickets$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.loadTickets),
      switchMap(({ params }) =>
        this.supportService.getTickets(params).pipe(
          map(response => SupportActions.loadTicketsSuccess({ response })),
          catchError(error => of(SupportActions.loadTicketsFailure({ 
            error: error.error?.message || 'Failed to load tickets' 
          })))
        )
      )
    )
  );

  loadTicketById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.loadTicketById),
      switchMap(({ id }) =>
        this.supportService.getTicketById(id).pipe(
          map(ticket => SupportActions.loadTicketByIdSuccess({ ticket })),
          catchError(error => of(SupportActions.loadTicketByIdFailure({ 
            error: error.error?.message || 'Failed to load ticket' 
          })))
        )
      )
    )
  );

  replyToTicket$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.replyToTicket),
      switchMap(({ ticketId, payload }) =>
        this.supportService.replyToTicket(ticketId, payload).pipe(
          map(ticket => SupportActions.replyToTicketSuccess({ ticket })),
          catchError(error => of(SupportActions.replyToTicketFailure({ 
            error: error.error?.message || 'Failed to send reply' 
          })))
        )
      )
    )
  );

  assignTicket$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.assignTicket),
      switchMap(({ ticketId, payload }) =>
        this.supportService.assignTicket(ticketId, payload).pipe(
          map(ticket => SupportActions.assignTicketSuccess({ ticket })),
          catchError(error => of(SupportActions.assignTicketFailure({ 
            error: error.error?.message || 'Failed to assign ticket' 
          })))
        )
      )
    )
  );

  updateTicketStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.updateTicketStatus),
      switchMap(({ ticketId, payload }) =>
        this.supportService.updateTicketStatus(ticketId, payload).pipe(
          map(ticket => SupportActions.updateTicketStatusSuccess({ ticket })),
          catchError(error => of(SupportActions.updateTicketStatusFailure({ 
            error: error.error?.message || 'Failed to update status' 
          })))
        )
      )
    )
  );

  updateTicketPriority$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.updateTicketPriority),
      switchMap(({ ticketId, payload }) =>
        this.supportService.updateTicketPriority(ticketId, payload).pipe(
          map(ticket => SupportActions.updateTicketPrioritySuccess({ ticket })),
          catchError(error => of(SupportActions.updateTicketPriorityFailure({ 
            error: error.error?.message || 'Failed to update priority' 
          })))
        )
      )
    )
  );

  markTicketAsRead$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupportActions.markTicketAsRead),
      switchMap(({ ticketId }) =>
        this.supportService.markAsRead(ticketId).pipe(
          map(ticket => SupportActions.markTicketAsReadSuccess({ ticket })),
          catchError(() => of()) // Silent fail for read status
        )
      )
    )
  );
}
