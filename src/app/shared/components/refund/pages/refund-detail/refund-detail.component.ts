import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { RefundService, Refund } from '../../../../../core/services/refund.service';
import { BadgeComponent } from '../../../ui/badge/badge.component';

@Component({
  selector: 'app-refund-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, BadgeComponent],
  templateUrl: './refund-detail.component.html'
})
export class RefundDetailComponent implements OnInit {
  private refundService = inject(RefundService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  Object = Object;
  refund = signal<Refund | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    const refundId = this.route.snapshot.paramMap.get('id');
    if (refundId) {
      this.loadRefundDetails(refundId);
    }
  }

  loadRefundDetails(refundId: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.refundService.getRefundById(refundId).subscribe({
      next: (refund) => {
        this.refund.set(refund);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load refund details');
        this.loading.set(false);
      }
    });
  }

  getStatusBadgeColor(status: string): 'success' | 'warning' | 'error' {
    const statusMap: Record<string, 'success' | 'warning' | 'error'> = {
      'processed': 'success',
      'created': 'warning',
      'failed': 'error'
    };
    return statusMap[status?.toLowerCase()] || 'warning';
  }

  getTypeBadgeColor(type: string): 'success' | 'warning' | 'error' {
    return type === 'full' ? 'error' : 'warning';
  }

  formatCurrency(amount: number, currency: string = 'INR'): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }

  formatDate(date: any): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getInitiatedByName(initiatedBy: any): string {
    if (!initiatedBy) return 'System';
    if (typeof initiatedBy === 'string') return initiatedBy;
    return initiatedBy.firstName && initiatedBy.lastName 
      ? `${initiatedBy.firstName} ${initiatedBy.lastName}` 
      : initiatedBy.email || initiatedBy.username || 'Admin';
  }

  getInitiatedByEmail(initiatedBy: any): string {
    if (!initiatedBy || typeof initiatedBy === 'string') return 'N/A';
    return initiatedBy.email || 'N/A';
  }

  goBack(): void {
    this.router.navigate(['/dashboard/refunds']);
  }

  viewOrder(): void {
    const orderId = this.refund()?.orderId;
    if (orderId) {
      this.router.navigate(['/dashboard/orders/tracking', orderId]);
    }
  }
}
