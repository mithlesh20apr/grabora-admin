// ============================================
// WALLET LIST COMPONENT
// Admin - Seller Wallets Overview
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

import * as FinanceActions from '../../../../state/finance/finance.actions';
import * as FinanceSelectors from '../../../../state/finance/finance.selectors';
import { SellerWallet } from '../../../../core/models/finance.model';

@Component({
  selector: 'app-wallet-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './wallet-list.component.html'
})
export class WalletListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  wallets: SellerWallet[] = [];
  loading = false;
  searchTerm = '';
  balanceFilter = '';
  
  stats = {
    totalBalance: 0,
    pendingSettlements: 0,
    todayPayouts: 0
  };

  constructor(private store: Store) {}

  ngOnInit() {
    this.store.select(FinanceSelectors.selectWallets)
      .pipe(takeUntil(this.destroy$))
      .subscribe(wallets => this.wallets = wallets);

    this.store.select(FinanceSelectors.selectFinanceLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.select(FinanceSelectors.selectWalletSummary)
      .pipe(takeUntil(this.destroy$))
      .subscribe(summary => {
        if (summary) {
          this.stats = {
            totalBalance: summary.totalAvailable || 0,
            pendingSettlements: summary.totalOnHold || 0,
            todayPayouts: summary.totalWithdrawn || 0
          };
        }
      });

    this.store.dispatch(FinanceActions.loadWallets({}));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  filterWallets() {
    this.store.dispatch(FinanceActions.loadWallets({
      filters: {
        sellerId: this.searchTerm || undefined
      }
    }));
  }

  initiateSettlement(wallet: SellerWallet) {
    if (confirm(`Initiate settlement for seller?`)) {
      this.store.dispatch(FinanceActions.loadWalletBySellerId({ sellerId: wallet._id }));
    }
  }
}
