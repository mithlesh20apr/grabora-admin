// ============================================
// SELLER ADMIN DETAIL COMPONENT
// API: /api/v2/seller/admin/:id
// Full seller detail with all admin actions
// ============================================

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

// Import Service and Models
import { SellerAdminService } from '../../../../core/services/seller-admin.service';
import {
  SellerAdminDetail,
  SellerAdminKycDocument,
  SellerAdminBadge,
  BadgeType
} from '../../../../core/models/seller-admin.model';

@Component({
  selector: 'app-seller-admin-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './seller-admin-detail.component.html'
})
export class SellerAdminDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  seller: SellerAdminDetail | null = null;
  loading = false;
  error: string | null = null;
  actionLoading = false;

  // Modal states
  showRejectModal = false;
  showSuspendModal = false;
  showBadgeModal = false;
  showKycModal = false;

  // Form data
  rejectReason = '';
  suspendReason = '';
  selectedBadgeType: BadgeType = 'verified';
  badgeExpiryDays: number | null = null;
  selectedKycDoc: SellerAdminKycDocument | null = null;
  kycVerifyStatus: 'verified' | 'rejected' = 'verified';
  kycRejectReason = '';

  // Badge options
  badgeTypes: { value: BadgeType; label: string }[] = [
    { value: 'fassured', label: 'FASSured' },
    { value: 'top_seller', label: 'Top Seller' },
    { value: 'fast_shipper', label: 'Fast Shipper' },
    { value: 'trusted_seller', label: 'Trusted Seller' },
    { value: 'verified', label: 'Verified' }
  ];

  constructor(
    private sellerAdminService: SellerAdminService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    const sellerId = this.route.snapshot.paramMap.get('id');
    if (sellerId) {
      this.loadSeller(sellerId);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadSeller(id: string) {
    this.loading = true;
    this.error = null;

    this.sellerAdminService.getSellerById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.loading = false;
          if (response.success) {
            this.seller = response.data.seller;
          }
        },
        error: (err) => {
          this.loading = false;
          this.error = err.error?.message || 'Failed to load seller details';
        }
      });
  }

  // ============================================
  // APPROVE SELLER
  // ============================================
  approveSeller() {
    if (!this.seller || this.actionLoading) return;
    
    if (confirm(`Are you sure you want to approve ${this.seller.storeName}?`)) {
      this.actionLoading = true;
      
      this.sellerAdminService.approveSeller(this.seller._id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.actionLoading = false;
            if (response.success) {
              this.loadSeller(this.seller!._id);
            }
          },
          error: (err) => {
            this.actionLoading = false;
            alert(err.error?.message || 'Failed to approve seller');
          }
        });
    }
  }

  // ============================================
  // REJECT SELLER
  // ============================================
  openRejectModal() {
    this.rejectReason = '';
    this.showRejectModal = true;
  }

  submitReject() {
    if (!this.seller || !this.rejectReason.trim()) return;
    
    this.actionLoading = true;
    
    this.sellerAdminService.rejectSeller(this.seller._id, { reason: this.rejectReason })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.actionLoading = false;
          this.showRejectModal = false;
          if (response.success) {
            this.loadSeller(this.seller!._id);
          }
        },
        error: (err) => {
          this.actionLoading = false;
          alert(err.error?.message || 'Failed to reject seller');
        }
      });
  }

  // ============================================
  // SUSPEND SELLER
  // ============================================
  openSuspendModal() {
    this.suspendReason = '';
    this.showSuspendModal = true;
  }

  submitSuspend() {
    if (!this.seller || !this.suspendReason.trim()) return;
    
    this.actionLoading = true;
    
    this.sellerAdminService.suspendSeller(this.seller._id, { reason: this.suspendReason })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.actionLoading = false;
          this.showSuspendModal = false;
          if (response.success) {
            this.loadSeller(this.seller!._id);
          }
        },
        error: (err) => {
          this.actionLoading = false;
          alert(err.error?.message || 'Failed to suspend seller');
        }
      });
  }

  // ============================================
  // REACTIVATE SELLER
  // ============================================
  reactivateSeller() {
    if (!this.seller || this.actionLoading) return;
    
    if (confirm(`Are you sure you want to reactivate ${this.seller.storeName}?`)) {
      this.actionLoading = true;
      
      this.sellerAdminService.reactivateSeller(this.seller._id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.actionLoading = false;
            if (response.success) {
              this.loadSeller(this.seller!._id);
            }
          },
          error: (err) => {
            this.actionLoading = false;
            alert(err.error?.message || 'Failed to reactivate seller');
          }
        });
    }
  }

  // ============================================
  // VERIFY KYC DOCUMENT
  // ============================================
  openKycModal(doc: SellerAdminKycDocument) {
    this.selectedKycDoc = doc;
    this.kycVerifyStatus = 'verified';
    this.kycRejectReason = '';
    this.showKycModal = true;
  }

  submitKycVerification() {
    if (!this.seller || !this.selectedKycDoc) return;
    
    const data: any = { status: this.kycVerifyStatus };
    if (this.kycVerifyStatus === 'rejected' && this.kycRejectReason) {
      data.rejectionReason = this.kycRejectReason;
    }
    
    this.actionLoading = true;
    
    this.sellerAdminService.verifyKycDocument(this.seller._id, this.selectedKycDoc._id, data)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.actionLoading = false;
          this.showKycModal = false;
          if (response.success) {
            this.loadSeller(this.seller!._id);
          }
        },
        error: (err) => {
          this.actionLoading = false;
          alert(err.error?.message || 'Failed to verify KYC document');
        }
      });
  }

  // ============================================
  // AWARD BADGE
  // ============================================
  openBadgeModal() {
    this.selectedBadgeType = 'verified';
    this.badgeExpiryDays = null;
    this.showBadgeModal = true;
  }

  submitBadge() {
    if (!this.seller) return;
    
    const data: any = { badgeType: this.selectedBadgeType };
    if (this.badgeExpiryDays) {
      data.expiresInDays = this.badgeExpiryDays;
    }
    
    this.actionLoading = true;
    
    this.sellerAdminService.awardBadge(this.seller._id, data)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.actionLoading = false;
          this.showBadgeModal = false;
          if (response.success) {
            this.loadSeller(this.seller!._id);
          }
        },
        error: (err) => {
          this.actionLoading = false;
          alert(err.error?.message || 'Failed to award badge');
        }
      });
  }

  // ============================================
  // HELPER METHODS
  // ============================================
  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      suspended: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      rejected: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
      verified: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
    };
    return classes[status] || classes['pending'];
  }

  getKycStatusClass(status: string): string {
    const classes: Record<string, string> = {
      verified: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    };
    return classes[status] || classes['pending'];
  }

  getBadgeClass(type: string): string {
    const classes: Record<string, string> = {
      fassured: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      top_seller: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      fast_shipper: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      trusted_seller: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      verified: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400'
    };
    return classes[type] || 'bg-gray-100 text-gray-800';
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatCurrency(amount: number | undefined): string {
    if (amount === undefined) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  closeModals() {
    this.showRejectModal = false;
    this.showSuspendModal = false;
    this.showBadgeModal = false;
    this.showKycModal = false;
  }
}
