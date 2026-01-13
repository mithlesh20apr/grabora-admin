import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BannerService } from '../../../../../core/services/banner.service';
import { Banner, BannerStatus } from '../../../../../core/models/banner.model';
import { ModalService } from '../../../../services/modal.service';
import { AddBannerModalComponent } from '../add-banner-modal/add-banner-modal.component';
import { EditBannerModalComponent } from '../edit-banner-modal/edit-banner-modal.component';

@Component({
  selector: 'app-banners-list',
  standalone: true,
  imports: [CommonModule, AddBannerModalComponent, EditBannerModalComponent],
  templateUrl: './banners-list.component.html'
})
export class BannersListComponent implements OnInit {
  private bannerService = inject(BannerService);
  private modalService = inject(ModalService);

  banners = signal<Banner[]>([]);
  loading = signal(false);
  selectedBanner = signal<Banner | null>(null);
  BannerStatus = BannerStatus;

  ngOnInit() {
    this.loadBanners();
  }

  loadBanners() {
    this.loading.set(true);
    this.bannerService.getBanners().subscribe({
      next: (response) => {
        if (response.success) {
          this.banners.set(response.data.sort((a, b) => a.priority - b.priority));
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  openAddModal() {
    this.modalService.open('add-banner-modal');
  }

  openEditModal(banner: Banner) {
    this.selectedBanner.set(banner);
    this.modalService.open('edit-banner-modal');
  }

  deleteBanner(id: string) {
    if (confirm('Are you sure you want to delete this banner?')) {
      this.bannerService.deleteBanner(id).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadBanners();
          }
        },
        error: () => {
          alert('Failed to delete banner');
        }
      });
    }
  }

  onBannerAdded() {
    this.loadBanners();
    this.modalService.close('add-banner-modal');
  }

  onBannerUpdated() {
    this.loadBanners();
    this.modalService.close('edit-banner-modal');
  }

  getStatusClass(status: BannerStatus): string {
    return status === BannerStatus.ACTIVE
      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400';
  }

  getActiveBanners(): number {
    return this.banners().filter(b => b.status === BannerStatus.ACTIVE).length;
  }

  getInactiveBanners(): number {
    return this.banners().filter(b => b.status === BannerStatus.INACTIVE).length;
  }
}
