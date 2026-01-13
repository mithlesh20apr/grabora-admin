import { Component, Output, EventEmitter, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BannerService } from '../../../../../core/services/banner.service';
import { BannerFormData, BannerStatus } from '../../../../../core/models/banner.model';
import { ModalService } from '../../../../services/modal.service';
import { ToastService } from '../../../../services/toast.service';
import { ImageCompressionService } from '../../../../../core/services/image-compression.service';

@Component({
  selector: 'app-add-banner-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-banner-modal.component.html'
})
export class AddBannerModalComponent {
  private bannerService = inject(BannerService);
  private modalService = inject(ModalService);
  private toastService = inject(ToastService);
  private imageCompressionService = inject(ImageCompressionService);

  @Output() bannerAdded = new EventEmitter<void>();

  formData = signal<BannerFormData>({
    title: '',
    subtitle: '',
    imageUrl: '',
    redirectTo: '',
    priority: 1,
    status: BannerStatus.ACTIVE
  });

  submitting = signal(false);
  uploadProgress = signal(0);
  showUrlInput = signal(false);
  imageUrlInput = signal('');
  selectedFile = signal<File | null>(null);
  BannerStatus = BannerStatus;

  isOpen(): boolean {
    return this.modalService.isOpen('add-banner-modal');
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    
    // Validate file
    const validation = this.imageCompressionService.validateImageFile(file, 10);
    if (!validation.valid) {
      this.toastService.error(validation.error!);
      return;
    }

    // Compress and store the image
    this.imageCompressionService.compressImage(file, {
      maxWidth: 1920,
      maxHeight: 1080,
      quality: 0.85
    }).then(result => {
      this.selectedFile.set(result.file);
      
      // Create preview for display
      this.imageCompressionService.createPreview(result.file).then(preview => {
        this.updateFormField('imageUrl', preview);
      });
      
      this.simulateUpload();
    }).catch(() => {
      this.toastService.error('Failed to process image');
    });
  }

  simulateUpload(): void {
    this.uploadProgress.set(0);
    const interval = setInterval(() => {
      const progress = this.uploadProgress();
      if (progress >= 100) {
        clearInterval(interval);
      } else {
        this.uploadProgress.set(Math.min(progress + 10, 100));
      }
    }, 100);
  }

  toggleUrlInput(): void {
    this.showUrlInput.update(show => !show);
  }

  useImageUrl(): void {
    const url = this.imageUrlInput();
    if (url) {
      this.updateFormField('imageUrl', url);
      this.showUrlInput.set(false);
      this.imageUrlInput.set('');
    }
  }

  closeModal() {
    this.modalService.close('add-banner-modal');
    this.resetForm();
  }

  resetForm() {
    this.formData.set({
      title: '',
      subtitle: '',
      imageUrl: '',
      redirectTo: '',
      priority: 1,
      status: BannerStatus.ACTIVE
    });
    this.uploadProgress.set(0);
    this.showUrlInput.set(false);
    this.imageUrlInput.set('');
    this.selectedFile.set(null);
  }

  onSubmit() {
    const data = this.formData();
    
    if (!data.imageUrl || !data.redirectTo) {
      this.toastService.error('Please fill in all required fields');
      return;
    }

    this.submitting.set(true);

    // Build FormData
    const formData = new FormData();
    if (data.title) formData.append('title', data.title);
    if (data.subtitle) formData.append('subtitle', data.subtitle);
    
    // Send file or URL
    const file = this.selectedFile();
    if (file) {
      formData.append('image', file, file.name);
    } else if (data.imageUrl) {
      formData.append('imageUrl', data.imageUrl);
    }
    
    if (data.redirectTo) formData.append('redirectTo', data.redirectTo);
    formData.append('priority', data.priority.toString());
    formData.append('status', data.status);

    this.bannerService.createBanner(formData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Banner created successfully');
          this.bannerAdded.emit();
          this.closeModal();
        }
        this.submitting.set(false);
      },
      error: () => {
        this.toastService.error('Failed to create banner');
        this.submitting.set(false);
      }
    });
  }

  updateFormField(field: keyof BannerFormData, value: any) {
    this.formData.update(data => ({ ...data, [field]: value }));
  }
}
