import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HomeCategoryService } from '../../../../core/services/home-category.service';
import { HomeCategory } from '../../../../core/models/home-category.model';
import { ToastService } from '../../../services/toast.service';
import { ImageCompressionService } from '../../../../core/services/image-compression.service';

@Component({
  selector: 'app-home-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home-categories.component.html'
})
export class HomeCategoriesComponent implements OnInit {
  private categoryService = inject(HomeCategoryService);
  private toastService = inject(ToastService);
  private imageCompressionService = inject(ImageCompressionService);

  categories = signal<HomeCategory[]>([]);
  loading = signal(false);
  editingCategory = signal<HomeCategory | null>(null);
  editForm = signal<Partial<HomeCategory>>({});
  uploadProgress = signal(0);
  showUrlInput = signal(false);
  imageUrlInput = signal('');
  selectedFile = signal<File | null>(null);

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.loading.set(true);
    this.categoryService.getHomeCategories().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories.set(response.data.sort((a, b) => a.priority - b.priority));
        }
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('Failed to load categories');
        this.loading.set(false);
      }
    });
  }

  startEdit(category: HomeCategory) {
    this.editingCategory.set(category);
    this.editForm.set({ ...category });
  }

  cancelEdit() {
    this.editingCategory.set(null);
    this.editForm.set({});
    this.selectedFile.set(null);
    this.uploadProgress.set(0);
    this.showUrlInput.set(false);
    this.imageUrlInput.set('');
  }

  saveEdit() {
    const editing = this.editingCategory();
    const form = this.editForm();
    
    if (!editing || !form.name) {
      return;
    }

    // Build FormData
    const formData = new FormData();
    if (form.name) formData.append('name', form.name);
    if (form.slug) formData.append('slug', form.slug);
    if (form.description) formData.append('description', form.description);
    
    // Send file or URL
    const file = this.selectedFile();
    if (file) {
      formData.append('image', file, file.name);
    } else if (form.imageUrl) {
      formData.append('imageUrl', form.imageUrl);
    }
    
    if (form.priority !== undefined) formData.append('priority', form.priority.toString());
    if (form.status) formData.append('status', form.status);

    this.categoryService.updateHomeCategory(editing._id, formData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Category updated successfully');
          this.loadCategories();
          this.cancelEdit();
        }
      },
      error: () => {
        this.toastService.error('Failed to update category');
      }
    });
  }

  updatePriority(categoryId: string, newPriority: number) {
    if (newPriority < 1) return;
    
    this.categoryService.updateCategoryPriority(categoryId, newPriority).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Priority updated successfully');
          this.loadCategories();
        }
      },
      error: () => {
        this.toastService.error('Failed to update priority');
      }
    });
  }

  moveCategoryUp(index: number) {
    if (index === 0) return;
    const categories = this.categories();
    const category = categories[index];
    this.updatePriority(category._id, category.priority - 1);
  }

  moveCategoryDown(index: number) {
    const categories = this.categories();
    if (index === categories.length - 1) return;
    const category = categories[index];
    this.updatePriority(category._id, category.priority + 1);
  }

  updateFormField(field: keyof HomeCategory, value: any) {
    this.editForm.update(form => ({ ...form, [field]: value }));
  }

  autoGenerateSlug(name?: string) {
    const currentName = name || this.editForm().name;
    if (currentName) {
      const slug = currentName
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '') // Remove special characters
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-'); // Replace multiple hyphens with single
      this.updateFormField('slug', slug);
    }
  }

  getStatusClass(status: string): string {
    return status === 'active'
      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400';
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
      maxWidth: 800,
      maxHeight: 600,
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
