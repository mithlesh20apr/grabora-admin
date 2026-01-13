import { Component, OnInit, inject, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { Category, CategoryStatus } from '../../../../core/models/categories.model';
import { ImageCompressionService } from '../../../../core/services/image-compression.service';
import * as CategoriesActions from '../../../../state/category/categories.actions';
import { selectAllCategories } from '../../../../state/category/categories.selectors';
import { Observable, map } from 'rxjs';

@Component({
  selector: 'app-add-category',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add.component.html',
  styleUrls: ['./add.component.css']
})
export class AddCategoryComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private imageCompressionService = inject(ImageCompressionService);
  private elementRef = inject(ElementRef);

  categoryForm!: FormGroup;
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  categories$: Observable<Category[]> = this.store.select(selectAllCategories);
  
  // Autocomplete properties
  filteredCategories$: Observable<Category[]> = this.categories$;
  showSuggestions = false;
  selectedExistingCategory: Category | null = null;
  isCreatingNew = true;
  
  statusOptions: CategoryStatus[] = ['active', 'inactive'];
  isCompressingImage = false;
  compressionProgress = 0;

  // Close dropdown when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showSuggestions = false;
    }
  }

  ngOnInit(): void {
    this.store.dispatch(CategoriesActions.loadCategories());
    this.initForm();
    this.setupNameAutocomplete();
  }

  initForm(): void {
    this.categoryForm = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(2)]),
      slug: new FormControl('', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]),
      parentId: new FormControl(null),
      imageUrl: new FormControl(''),
      status: new FormControl('active', [Validators.required]),
    });

    // Auto-generate slug from name
    this.categoryForm.get('name')?.valueChanges.subscribe(name => {
      if (name && !this.categoryForm.get('slug')?.dirty) {
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        this.categoryForm.patchValue({ slug }, { emitEvent: false });
      }
    });
  }

  setupNameAutocomplete(): void {
    this.categoryForm.get('name')?.valueChanges.subscribe(searchTerm => {
      if (searchTerm && searchTerm.length > 0) {
        this.filteredCategories$ = this.categories$.pipe(
          map(categories => categories.filter(cat => 
            cat.name.toLowerCase().includes(searchTerm.toLowerCase())
          ))
        );
        // If user is typing, they might be creating new
        if (this.selectedExistingCategory?.name !== searchTerm) {
          this.selectedExistingCategory = null;
          this.isCreatingNew = true;
        }
      } else {
        this.filteredCategories$ = this.categories$;
      }
    });
  }

  onNameInputFocus(): void {
    this.showSuggestions = true;
  }

  onNameInputBlur(): void {
    // Delay to allow click on suggestion
    setTimeout(() => {
      this.showSuggestions = false;
    }, 200);
  }

  selectExistingCategory(category: Category): void {
    this.selectedExistingCategory = category;
    this.isCreatingNew = false;
    this.showSuggestions = false;
    
    // Populate form with selected category data
    this.categoryForm.patchValue({
      name: category.name,
      slug: category.slug || '',
      parentId: category.parentId || null,
      status: category.status || 'active'
    });

    if (category.imageUrl) {
      this.imagePreview = category.imageUrl;
      this.categoryForm.patchValue({ imageUrl: category.imageUrl });
    }
  }

  clearSelectedCategory(): void {
    this.selectedExistingCategory = null;
    this.isCreatingNew = true;
    this.categoryForm.reset({
      name: '',
      slug: '',
      parentId: null,
      imageUrl: '',
      status: 'active'
    });
    this.imagePreview = null;
    this.selectedImage = null;
  }

  async onImageSelect(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      // Validate file
      const validation = this.imageCompressionService.validateImageFile(file, 10);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }

      this.isCompressingImage = true;
      this.compressionProgress = 0;
      
      try {
        // Compress image using service with progress updates
        this.compressionProgress = 30;
        const result = await this.imageCompressionService.compressImage(file, {
          maxWidth: 1024,
          maxHeight: 1024,
          quality: 0.85,
          maxSizeMB: 10
        });
        
        this.compressionProgress = 70;
        this.selectedImage = result.file;
        this.imagePreview = await this.imageCompressionService.createPreview(result.file);
        
        this.compressionProgress = 100;
        setTimeout(() => {
          this.isCompressingImage = false;
          this.compressionProgress = 0;
        }, 1000);
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Failed to process image. Please try again.');
        this.isCompressingImage = false;
        this.compressionProgress = 0;
      }
    }
  }

  removeImage(): void {
    this.selectedImage = null;
    this.imagePreview = null;
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) {
      Object.keys(this.categoryForm.controls).forEach(key => {
        this.categoryForm.get(key)?.markAsTouched();
      });
      return;
    }

    const formData = new FormData();
    formData.append('name', this.categoryForm.value.name);
    formData.append('slug', this.categoryForm.value.slug);
    formData.append('status', this.categoryForm.value.status);
    
    if (this.categoryForm.value.parentId) {
      formData.append('parentId', this.categoryForm.value.parentId);
    }
    if (this.categoryForm.value.imageUrl) {
      formData.append('imageUrl', this.categoryForm.value.imageUrl);
    }
    if (this.selectedImage) {
      formData.append('image', this.selectedImage);
    }

    this.store.dispatch(CategoriesActions.createCategory({ category: formData as any }));
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/categories']);
  }
}
