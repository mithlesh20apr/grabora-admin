// ============================================
// WALLET DETAIL COMPONENT
// Admin - Seller Wallet Detail
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as FinanceActions from '../../../../state/finance/finance.actions';
import * as FinanceSelectors from '../../../../state/finance/finance.selectors';
import { SellerWallet, WalletTransaction } from '../../../../core/models/finance.model';

@Component({
  selector: 'app-wallet-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './wallet-detail.component.html'
})
export class WalletDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  wallet: SellerWallet | null = null;
  transactions: WalletTransaction[] = [];
  loading = false;

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const walletId = this.route.snapshot.params['id'];

    this.store.select(FinanceSelectors.selectSelectedWallet)
      .pipe(takeUntil(this.destroy$))
      .subscribe(wallet => this.wallet = wallet ?? null);

    this.store.select(FinanceSelectors.selectSelectedWalletDetail)
      .pipe(takeUntil(this.destroy$))
      .subscribe(detail => {
        if (detail && detail.transactions) {
          this.transactions = detail.transactions;
        }
      });

    this.store.select(FinanceSelectors.selectFinanceLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    if (walletId) {
      this.store.dispatch(FinanceActions.loadWalletBySellerId({ sellerId: walletId }));
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getTypeClass(type: string): string {
    const classes: Record<string, string> = {
      credit: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      debit: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      settlement: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      refund: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'
    };
    return classes[type] || classes['credit'];
  }

  initiateSettlement() {
    if (this.wallet && confirm('Initiate settlement for this wallet?')) {
      this.store.dispatch(FinanceActions.loadWalletBySellerId({ sellerId: this.wallet._id }));
    }
  }
}
