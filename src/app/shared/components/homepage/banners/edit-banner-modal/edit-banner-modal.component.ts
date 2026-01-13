import { Component, Input, Output, EventEmitter, inject, signal, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BannerService } from '../../../../../core/services/banner.service';
import { Banner, BannerFormData, BannerStatus } from '../../../../../core/models/banner.model';
import { ModalService } from '../../../../services/modal.service';
import { ToastService } from '../../../../services/toast.service';
import { ImageCompressionService } from '../../../../../core/services/image-compression.service';

@Component({
  selector: 'app-edit-banner-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-banner-modal.component.html'
})
export class EditBannerModalComponent implements OnChanges {
  private bannerService = inject(BannerService);
  private modalService = inject(ModalService);
  private toastService = inject(ToastService);
  private imageCompressionService = inject(ImageCompressionService);

  @Input() banner!: Banner;
  @Output() bannerUpdated = new EventEmitter<void>();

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

  ngOnChanges(changes: SimpleChanges) {
    if (changes['banner'] && this.banner) {
      this.formData.set({
        title: this.banner.title,
        subtitle: this.banner.subtitle,
        imageUrl: this.banner.imageUrl,
        redirectTo: this.banner.redirectTo,
        priority: this.banner.priority,
        status: this.banner.status
      });
    }
  }

  isOpen(): boolean {
    return this.modalService.isOpen('edit-banner-modal');
  }

  closeModal() {
    this.modalService.close('edit-banner-modal');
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

    this.bannerService.updateBanner(this.banner._id, formData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Banner updated successfully');
          this.bannerUpdated.emit();
          this.closeModal();
        }
        this.submitting.set(false);
      },
      error: () => {
        this.toastService.error('Failed to update banner');
        this.submitting.set(false);
      }
    });
  }

  updateFormField(field: keyof BannerFormData, value: any) {
    this.formData.update(data => ({ ...data, [field]: value }));
  }

  onFileSelected(event: Event) {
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

  simulateUpload() {
    this.uploadProgress.set(0);
    const interval = setInterval(() => {
      this.uploadProgress.update(p => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 10;
      });
    }, 100);
  }

  private compressImage(file: File): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          if (!ctx) {
            reject('Failed to get canvas context');
            return;
          }

          // Calculate new dimensions (max 1920x1080 for banners)
          const MAX_WIDTH = 1920;
          const MAX_HEIGHT = 1080;
          let width = img.width;
          let height = img.height;

          if (width > MAX_WIDTH) {
            height = (height * MAX_WIDTH) / width;
            width = MAX_WIDTH;
          }

          if (height > MAX_HEIGHT) {
            width = (width * MAX_HEIGHT) / height;
            height = MAX_HEIGHT;
          }

          canvas.width = width;
          canvas.height = height;

          // Draw and compress
          ctx.drawImage(img, 0, 0, width, height);
          
          // Convert to blob with 0.85 quality
          canvas.toBlob((blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject('Failed to compress image');
            }
          }, 'image/jpeg', 0.85);
        };
        
        img.onerror = () => reject('Failed to load image');
        img.src = e.target?.result as string;
      };
      
      reader.onerror = () => reject('Failed to read file');
      reader.readAsDataURL(file);
    });
  }

  toggleUrlInput() {
    this.showUrlInput.update(v => !v);
  }

  useImageUrl() {
    const url = this.imageUrlInput();
    if (url.trim()) {
      this.updateFormField('imageUrl', url.trim());
      this.imageUrlInput.set('');
      this.showUrlInput.set(false);
    }
  }
}
