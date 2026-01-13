// ============================================
// PERFORMANCE STATE EFFECTS
// Admin Performance NgRx Effects
// ============================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap, mergeMap } from 'rxjs/operators';
import { AdminPerformanceService } from '../../core/services/admin-performance.service';
import * as PerformanceActions from './performance.actions';

@Injectable()
export class PerformanceEffects {
  private actions$ = inject(Actions);
  private performanceService = inject(AdminPerformanceService);

  // ============================================
  // SELLER PERFORMANCE EFFECTS
  // ============================================

  loadSellersPerformance$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerformanceActions.loadSellersPerformance),
      switchMap(({ filters }) =>
        this.performanceService.getSellersPerformance(filters).pipe(
          map((response: any) =>
            PerformanceActions.loadSellersPerformanceSuccess({
              performances: response.data?.performances || [],
              stats: response.data?.stats || null,
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(PerformanceActions.loadSellersPerformanceFailure({
              error: error?.error?.message || 'Failed to load sellers performance'
            }))
          )
        )
      )
    )
  );

  loadSellerPerformanceById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerformanceActions.loadSellerPerformanceById),
      switchMap(({ sellerId }) =>
        this.performanceService.getSellerPerformance(sellerId).pipe(
          map((response: any) =>
            PerformanceActions.loadSellerPerformanceByIdSuccess({
              performance: response.data?.performance || null,
              seller: response.data?.seller || null,
              badges: response.data?.badges || []
            })
          ),
          catchError((error) =>
            of(PerformanceActions.loadSellerPerformanceByIdFailure({
              error: error?.error?.message || 'Failed to load seller performance details'
            }))
          )
        )
      )
    )
  );

  // ============================================
  // LEADERBOARD EFFECTS
  // ============================================

  loadLeaderboard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerformanceActions.loadLeaderboard),
      switchMap(({ filters }) =>
        this.performanceService.getLeaderboard(filters || { metric: 'rating' }).pipe(
          map((response: any) =>
            PerformanceActions.loadLeaderboardSuccess({
              entries: response.data?.leaderboard || [],
              period: response.data?.period || 'monthly',
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(PerformanceActions.loadLeaderboardFailure({
              error: error?.error?.message || 'Failed to load leaderboard'
            }))
          )
        )
      )
    )
  );

  // ============================================
  // BADGE EFFECTS
  // ============================================

  loadBadges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerformanceActions.loadBadges),
      switchMap(() =>
        this.performanceService.getBadges().pipe(
          map((response: any) =>
            PerformanceActions.loadBadgesSuccess({
              badges: response.data?.badges || [],
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(PerformanceActions.loadBadgesFailure({
              error: error?.error?.message || 'Failed to load badges'
            }))
          )
        )
      )
    )
  );

  loadBadgesBySeller$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerformanceActions.loadBadgesBySeller),
      switchMap(({ sellerId }) =>
        this.performanceService.getBadgesBySeller(sellerId).pipe(
          map((response: any) =>
            PerformanceActions.loadBadgesBySellerSuccess({
              sellerId,
              badges: response.data?.badges || []
            })
          ),
          catchError((error) =>
            of(PerformanceActions.loadBadgesBySellerFailure({
              error: error?.error?.message || 'Failed to load seller badges'
            }))
          )
        )
      )
    )
  );

  awardBadge$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerformanceActions.awardBadge),
      mergeMap(({ data }) =>
        this.performanceService.awardBadge(data).pipe(
          map((response: any) =>
            PerformanceActions.awardBadgeSuccess({
              badge: response.data?.badge
            })
          ),
          catchError((error) =>
            of(PerformanceActions.awardBadgeFailure({
              error: error?.error?.message || 'Failed to award badge'
            }))
          )
        )
      )
    )
  );

  revokeBadge$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerformanceActions.revokeBadge),
      mergeMap(({ badgeId, data }) =>
        this.performanceService.revokeBadge(badgeId, data).pipe(
          map(() =>
            PerformanceActions.revokeBadgeSuccess({
              badgeId
            })
          ),
          catchError((error) =>
            of(PerformanceActions.revokeBadgeFailure({
              error: error?.error?.message || 'Failed to revoke badge'
            }))
          )
        )
      )
    )
  );

  bulkAwardBadges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerformanceActions.bulkAwardBadges),
      mergeMap(({ data }) =>
        this.performanceService.bulkAwardBadges(data).pipe(
          map((response: any) =>
            PerformanceActions.bulkAwardBadgesSuccess({
              badges: response.data?.badges || [],
              awardedCount: response.data?.awardedCount || 0
            })
          ),
          catchError((error) =>
            of(PerformanceActions.bulkAwardBadgesFailure({
              error: error?.error?.message || 'Failed to bulk award badges'
            }))
          )
        )
      )
    )
  );

  autoAwardBadges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerformanceActions.autoAwardBadges),
      mergeMap(() =>
        this.performanceService.autoAwardBadges().pipe(
          map((response: any) =>
            PerformanceActions.autoAwardBadgesSuccess({
              result: response.data
            })
          ),
          catchError((error) =>
            of(PerformanceActions.autoAwardBadgesFailure({
              error: error?.error?.message || 'Failed to auto award badges'
            }))
          )
        )
      )
    )
  );
}
