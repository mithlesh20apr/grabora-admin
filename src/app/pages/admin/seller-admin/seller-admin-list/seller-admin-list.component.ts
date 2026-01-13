// ============================================
// SELLER ADMIN LIST COMPONENT
// API: /api/v2/seller/admin/list
// List all sellers with filters and pagination
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

// Import Service and Models
import { SellerAdminService } from '../../../../core/services/seller-admin.service';
import {
  SellerAdminListItem,
  SellerAdminStats,
  SellerAdminPagination,
  SellerAdminListFilters,
  SellerAdminStatus
} from '../../../../core/models/seller-admin.model';

@Component({
  selector: 'app-seller-admin-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './seller-admin-list.component.html'
})
export class SellerAdminListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  sellers: SellerAdminListItem[] = [];
  stats: SellerAdminStats | null = null;
  pagination: SellerAdminPagination | null = null;
  loading = false;
  error: string | null = null;

  // Filters
  searchTerm = '';
  selectedStatus: SellerAdminStatus | '' = '';
  selectedApproval = '';
  selectedKyc = '';
  sortBy = 'createdAt';
  sortOrder: number = -1;

  Math = Math; // For template

  constructor(private sellerAdminService: SellerAdminService) {}

  ngOnInit() {
    this.loadStats();
    this.loadSellers();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadStats() {
    this.sellerAdminService.getSellerStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.stats = response.data;
          }
        },
        error: (err) => {
          console.error('Error loading stats:', err);
        }
      });
  }

  loadSellers() {
    this.loading = true;
    this.error = null;

    const filters: SellerAdminListFilters = {
      page: this.pagination?.page || 1,
      limit: 10,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder
    };

    if (this.searchTerm) {
      filters.search = this.searchTerm;
    }

    if (this.selectedStatus) {
      filters.status = this.selectedStatus;
    }

    if (this.selectedApproval !== '') {
      filters.isApproved = this.selectedApproval === 'true';
    }

    if (this.selectedKyc !== '') {
      filters.isKycCompleted = this.selectedKyc === 'true';
    }

    this.sellerAdminService.getSellerList(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.loading = false;
          if (response.success) {
            this.sellers = response.data.sellers;
            this.pagination = response.data.pagination;
          }
        },
        error: (err) => {
          this.loading = false;
          this.error = err.error?.message || 'Failed to load sellers';
          console.error('Error loading sellers:', err);
        }
      });
  }

  onSearch() {
    if (this.pagination) {
      this.pagination.page = 1;
    }
    this.loadSellers();
  }

  onFilterChange() {
    if (this.pagination) {
      this.pagination.page = 1;
    }
    this.loadSellers();
  }

  loadPage(page: number) {
    if (this.pagination) {
      this.pagination.page = page;
    }
    this.loadSellers();
  }

  // Quick Actions
  approveSeller(seller: SellerAdminListItem) {
    if (confirm(`Are you sure you want to approve ${seller.storeName}?`)) {
      this.sellerAdminService.approveSeller(seller._id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.loadSellers();
              this.loadStats();
            }
          },
          error: (err) => {
            alert(err.error?.message || 'Failed to approve seller');
          }
        });
    }
  }

  suspendSeller(seller: SellerAdminListItem) {
    const reason = prompt('Enter reason for suspension:');
    if (reason) {
      this.sellerAdminService.suspendSeller(seller._id, { reason })
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.loadSellers();
              this.loadStats();
            }
          },
          error: (err) => {
            alert(err.error?.message || 'Failed to suspend seller');
          }
        });
    }
  }

  reactivateSeller(seller: SellerAdminListItem) {
    if (confirm(`Are you sure you want to reactivate ${seller.storeName}?`)) {
      this.sellerAdminService.reactivateSeller(seller._id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.loadSellers();
              this.loadStats();
            }
          },
          error: (err) => {
            alert(err.error?.message || 'Failed to reactivate seller');
          }
        });
    }
  }

  // Helper methods
  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getStatusClass(status: SellerAdminStatus): string {
    const classes: Record<string, string> = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      suspended: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      rejected: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
    };
    return classes[status] || classes['pending'];
  }

  getBusinessTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      individual: 'Individual',
      company: 'Company',
      partnership: 'Partnership',
      proprietorship: 'Proprietorship'
    };
    return labels[type] || type;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
}
