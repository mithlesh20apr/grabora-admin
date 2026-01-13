import { Component, OnInit, inject, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, filter, take, map } from 'rxjs';
import { Category, CategoryStatus } from '../../../../core/models/categories.model';
import { ImageCompressionService } from '../../../../core/services/image-compression.service';
import * as CategoriesActions from '../../../../state/category/categories.actions';
import { selectAllCategories, selectCategoryById } from '../../../../state/category/categories.selectors';

@Component({
  selector: 'app-edit-category',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit.component.html',
  styleUrls: ['./edit.component.css']
})

export class EditComponentCategory implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private elementRef = inject(ElementRef);
  private imageCompressionService = inject(ImageCompressionService);

  categoryForm!: FormGroup;
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  categories$: Observable<Category[]> = this.store.select(selectAllCategories);
  currentCategory: Category | null = null;
  categoryId: string = '';
  
  // Autocomplete properties
  filteredCategories$: Observable<Category[]> = this.categories$;
  showSuggestions = false;
  selectedExistingCategory: Category | null = null;
  
  statusOptions: CategoryStatus[] = ['active', 'inactive'];
  isLoading = true;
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
    this.categoryId = this.route.snapshot.paramMap.get('id') || '';
    
    if (this.categoryId) {
      this.store.dispatch(CategoriesActions.loadCategoryById({ id: this.categoryId }));
      
      this.store.select(selectCategoryById(this.categoryId))
        .pipe(
          filter(category => !!category),
          take(1)
        )
        .subscribe(category => {
          this.currentCategory = category as Category;
          this.isLoading = false;
          this.initForm();
          this.populateForm();
        });
    } else {
      this.isLoading = false;
      this.initForm();
    }
  }

  initForm(): void {
    this.categoryForm = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(2)]),
      slug: new FormControl('', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]),
      parentId: new FormControl(null),
      imageUrl: new FormControl(''),
      status: new FormControl('active', [Validators.required]),
    });

    // Auto-generate slug from name only if creating new slug
    this.categoryForm.get('name')?.valueChanges.subscribe(name => {
      if (name && !this.categoryForm.get('slug')?.dirty && !this.currentCategory) {
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        this.categoryForm.patchValue({ slug }, { emitEvent: false });
      }
    });

    this.setupNameAutocomplete();
  }

  setupNameAutocomplete(): void {
    this.categoryForm.get('name')?.valueChanges.subscribe(searchTerm => {
      if (searchTerm && searchTerm.length > 0) {
        this.filteredCategories$ = this.categories$.pipe(
          map(categories => categories.filter(cat => 
            cat.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            (cat._id || cat.id) !== this.categoryId // Exclude current category
          ))
        );
        // If user is typing something different, clear selection
        if (this.selectedExistingCategory?.name !== searchTerm) {
          this.selectedExistingCategory = null;
        }
      } else {
        this.filteredCategories$ = this.categories$.pipe(
          map(categories => categories.filter(cat => 
            (cat._id || cat.id) !== this.categoryId
          ))
        );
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
    
    // Update the category ID to edit the selected category instead
    this.categoryId = category._id || category.id || '';
    this.currentCategory = category;
  }

  clearSelectedCategory(): void {
    this.selectedExistingCategory = null;
    // Restore original category
    this.categoryId = this.route.snapshot.paramMap.get('id') || '';
    if (this.categoryId) {
      this.store.select(selectCategoryById(this.categoryId))
        .pipe(take(1))
        .subscribe(category => {
          if (category) {
            this.currentCategory = category;
            this.populateForm();
          }
        });
    }
  }

  populateForm(): void {
    if (this.currentCategory) {
      this.categoryForm.patchValue({
        name: this.currentCategory.name,
        slug: this.currentCategory.slug || '',
        parentId: this.currentCategory.parentId || null,
        imageUrl: this.currentCategory.imageUrl || '',
        status: this.currentCategory.status || 'active'
      });

      if (this.currentCategory.imageUrl) {
        this.imagePreview = this.currentCategory.imageUrl;
      }
    }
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
          maxWidth: 800,
          maxHeight: 600,
          quality: 0.85
        });
        this.compressionProgress = 70;

        this.selectedImage = result.file;
        
        // Create preview
        this.imagePreview = await this.imageCompressionService.createPreview(result.file);
        this.compressionProgress = 100;
      } catch (error) {
        alert('Failed to process image. Please try again.');
      } finally {
        this.isCompressingImage = false;
      }
    }
  }

  removeImage(): void {
    this.selectedImage = null;
    this.imagePreview = null;
    this.categoryForm.patchValue({ imageUrl: '' });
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
    if (this.categoryForm.value.imageUrl && !this.selectedImage) {
      formData.append('imageUrl', this.categoryForm.value.imageUrl);
    }
    if (this.selectedImage) {
      formData.append('image', this.selectedImage);
    }

    // Pass FormData directly with id metadata
    const updatedCategory: any = formData;
    updatedCategory._id = this.categoryId;
    updatedCategory.id = this.categoryId;
    this.store.dispatch(CategoriesActions.updateCategory({ category: updatedCategory }));
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/categories']);
  }
}