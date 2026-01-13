// ============================================
// SELLER LIST COMPONENT
// Admin Seller Management - List View
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

// Import Actions and Selectors
import * as SellerActions from '../../../../state/seller/seller.actions';
import * as SellerSelectors from '../../../../state/seller/seller.selectors';

// Import Models
import { Seller, SellerSummary, SellerFilters, SellerStatus } from '../../../../core/models/seller.model';

@Component({
  selector: 'app-seller-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './seller-list.component.html'
})
export class SellerListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  sellers: SellerSummary[] = [];
  stats: any = null;
  pagination: any = null;
  loading = false;
  error: string | null = null;

  // Filters
  searchTerm = '';
  selectedStatus: SellerStatus | '' = '';
  selectedVerification = '';

  Math = Math; // For template

  constructor(private store: Store) {}

  ngOnInit() {
    // Subscribe to selectors
    this.store.select(SellerSelectors.selectAllSellers)
      .pipe(takeUntil(this.destroy$))
      .subscribe(sellers => this.sellers = sellers);

    this.store.select(SellerSelectors.selectSellerStats)
      .pipe(takeUntil(this.destroy$))
      .subscribe(stats => this.stats = stats);

    this.store.select(SellerSelectors.selectSellerPagination)
      .pipe(takeUntil(this.destroy$))
      .subscribe(pagination => this.pagination = pagination);

    this.store.select(SellerSelectors.selectSellerLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.store.select(SellerSelectors.selectSellerError)
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => this.error = error);

    // Load initial data
    this.loadSellers();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadSellers() {
    const filters: SellerFilters = {
      page: 1,
      limit: 10
    };

    if (this.searchTerm) {
      filters.search = this.searchTerm;
    }

    if (this.selectedStatus) {
      filters.status = this.selectedStatus;
    }

    if (this.selectedVerification) {
      filters.isApproved = this.selectedVerification === 'true';
    }

    this.store.dispatch(SellerActions.loadSellers({ filters }));
  }

  onSearch() {
    this.loadSellers();
  }

  onFilterChange() {
    this.loadSellers();
  }

  loadPage(page: number) {
    const filters: SellerFilters = {
      page,
      limit: 10,
      search: this.searchTerm || undefined,
      status: this.selectedStatus || undefined,
      isApproved: this.selectedVerification ? this.selectedVerification === 'true' : undefined
    };

    this.store.dispatch(SellerActions.loadSellers({ filters }));
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getStatusClass(status: SellerStatus): string {
    const classes: Record<string, string> = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      suspended: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      blocked: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
    };
    return classes[status] || classes['active'];
  }

  approveSeller(seller: SellerSummary) {
    if (confirm(`Are you sure you want to approve ${seller.storeName}?`)) {
      this.store.dispatch(SellerActions.approveSeller({ id: seller._id, data: {} }));
    }
  }

  suspendSeller(seller: SellerSummary) {
    const reason = prompt('Enter reason for suspension:');
    if (reason) {
      this.store.dispatch(SellerActions.updateSellerStatus({ 
        id: seller._id, 
        data: { status: 'suspended', reason } 
      }));
    }
  }
}
