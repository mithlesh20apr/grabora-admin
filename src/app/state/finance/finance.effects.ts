// ============================================
// FINANCE STATE EFFECTS
// Admin Finance NgRx Effects
// ============================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap, mergeMap } from 'rxjs/operators';
import { AdminFinanceService } from '../../core/services/admin-finance.service';
import * as FinanceActions from './finance.actions';

@Injectable()
export class FinanceEffects {
  private actions$ = inject(Actions);
  private financeService = inject(AdminFinanceService);

  // ============================================
  // WALLET EFFECTS
  // ============================================

  loadWallets$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.loadWallets),
      switchMap(({ filters }) =>
        this.financeService.getWallets(filters).pipe(
          map((response: any) =>
            FinanceActions.loadWalletsSuccess({
              wallets: response.data?.wallets || [],
              summary: response.data?.summary || null,
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(FinanceActions.loadWalletsFailure({
              error: error?.error?.message || 'Failed to load wallets'
            }))
          )
        )
      )
    )
  );

  loadWalletBySellerId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.loadWalletBySellerId),
      switchMap(({ sellerId }) =>
        this.financeService.getWalletBySellerId(sellerId).pipe(
          map((response: any) =>
            FinanceActions.loadWalletBySellerIdSuccess({
              wallet: response.data?.wallet || null,
              seller: response.data?.seller || null,
              transactions: response.data?.transactions || []
            })
          ),
          catchError((error) =>
            of(FinanceActions.loadWalletBySellerIdFailure({
              error: error?.error?.message || 'Failed to load wallet details'
            }))
          )
        )
      )
    )
  );

  adjustWallet$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.adjustWallet),
      mergeMap(({ sellerId, data }) =>
        this.financeService.adjustWallet(sellerId, data).pipe(
          map((response: any) =>
            FinanceActions.adjustWalletSuccess({
              sellerId,
              wallet: response.data?.wallet || { availableBalance: 0 },
              transaction: response.data?.transaction || null
            })
          ),
          catchError((error) =>
            of(FinanceActions.adjustWalletFailure({
              error: error?.error?.message || 'Failed to adjust wallet'
            }))
          )
        )
      )
    )
  );

  holdWalletAmount$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.holdWalletAmount),
      mergeMap(({ sellerId, data }) =>
        this.financeService.holdWalletAmount(sellerId, data).pipe(
          map((response: any) =>
            FinanceActions.holdWalletAmountSuccess({
              sellerId,
              wallet: response.data?.wallet || { availableBalance: 0, onHoldBalance: 0 }
            })
          ),
          catchError((error) =>
            of(FinanceActions.holdWalletAmountFailure({
              error: error?.error?.message || 'Failed to hold wallet amount'
            }))
          )
        )
      )
    )
  );

  releaseHoldAmount$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.releaseHoldAmount),
      mergeMap(({ sellerId, data }) =>
        this.financeService.releaseHoldAmount(sellerId, data).pipe(
          map((response: any) =>
            FinanceActions.releaseHoldAmountSuccess({
              sellerId,
              wallet: response.data?.wallet || { availableBalance: 0, onHoldBalance: 0 }
            })
          ),
          catchError((error) =>
            of(FinanceActions.releaseHoldAmountFailure({
              error: error?.error?.message || 'Failed to release hold amount'
            }))
          )
        )
      )
    )
  );

  // ============================================
  // SETTLEMENT EFFECTS
  // ============================================

  loadSettlements$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.loadSettlements),
      switchMap(({ filters }) =>
        this.financeService.getSettlements(filters).pipe(
          map((response: any) =>
            FinanceActions.loadSettlementsSuccess({
              settlements: response.data?.settlements || [],
              stats: response.data?.stats || null,
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(FinanceActions.loadSettlementsFailure({
              error: error?.error?.message || 'Failed to load settlements'
            }))
          )
        )
      )
    )
  );

  loadPendingSettlements$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.loadPendingSettlements),
      switchMap(() =>
        this.financeService.getPendingSettlements().pipe(
          map((response: any) =>
            FinanceActions.loadPendingSettlementsSuccess({
              settlements: response.data?.settlements || [],
              totalPendingAmount: response.data?.totalPendingAmount || 0,
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(FinanceActions.loadPendingSettlementsFailure({
              error: error?.error?.message || 'Failed to load pending settlements'
            }))
          )
        )
      )
    )
  );

  createSettlement$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.createSettlement),
      mergeMap(({ data }) =>
        this.financeService.createSettlement(data).pipe(
          map((response: any) =>
            FinanceActions.createSettlementSuccess({
              settlement: response.data?.settlement
            })
          ),
          catchError((error) =>
            of(FinanceActions.createSettlementFailure({
              error: error?.error?.message || 'Failed to create settlement'
            }))
          )
        )
      )
    )
  );

  paySettlement$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.paySettlement),
      mergeMap(({ id, data }) =>
        this.financeService.paySettlement(id, data).pipe(
          map((response: any) =>
            FinanceActions.paySettlementSuccess({
              settlement: response.data?.settlement
            })
          ),
          catchError((error) =>
            of(FinanceActions.paySettlementFailure({
              error: error?.error?.message || 'Failed to pay settlement'
            }))
          )
        )
      )
    )
  );

  rejectSettlement$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.rejectSettlement),
      mergeMap(({ id, data }) =>
        this.financeService.rejectSettlement(id, data).pipe(
          map((response: any) =>
            FinanceActions.rejectSettlementSuccess({
              settlement: response.data?.settlement
            })
          ),
          catchError((error) =>
            of(FinanceActions.rejectSettlementFailure({
              error: error?.error?.message || 'Failed to reject settlement'
            }))
          )
        )
      )
    )
  );

  bulkPaySettlements$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinanceActions.bulkPaySettlements),
      mergeMap(({ data }) =>
        this.financeService.bulkPaySettlements(data).pipe(
          map((response: any) =>
            FinanceActions.bulkPaySettlementsSuccess({
              result: response.data
            })
          ),
          catchError((error) =>
            of(FinanceActions.bulkPaySettlementsFailure({
              error: error?.error?.message || 'Failed to process bulk payment'
            }))
          )
        )
      )
    )
  );
}
