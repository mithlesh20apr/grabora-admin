import { Component, OnInit, inject, signal, computed, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormArray, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Router, RouterLink } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { ProductsService } from '../../../../../core/services/products.service';
import { ImageCompressionService } from '../../../../../core/services/image-compression.service';
import { CategoryTemplateService } from '../../../../../core/services/category-template.service';
import { Product, ProductStatus, ProductVariant } from '../../../../../core/models/products.model';
import { Category } from '../../../../../core/models/categories.model';
import { CategoryTemplate, TemplateField, AttributeValidationResult } from '../../../../../core/models/category-template.model';
import * as ProductsActions from '../../../../../state/products/products.actions';
import { selectAllCategories } from '../../../../../state/category/categories.selectors';
import * as CategoriesActions from '../../../../../state/category/categories.actions';

// Interface for JSON import
export interface ProductJsonImport {
  title: string;
  slug?: string;
  sku?: string;
  shortDescription?: string;
  description?: string;
  brand?: string;
  categoryId?: string;
  tags?: string[] | string;
  price: number;
  salePrice?: number;
  mrp?: number;
  costPrice?: number;
  stock?: number;
  lowStockThreshold?: number;
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  status?: ProductStatus;
  isFeatured?: boolean;
  flashSale?: boolean;
  discount?: number;
  attributes?: { [key: string]: any };
  variants?: Array<{
    sku: string;
    price: number;
    salePrice?: number;
    mrp?: number;
    additionalPrice?: number;
    stock?: number;
    active?: boolean;
    attributes?: { [key: string]: any };
  }>;
}

@Component({
  selector: 'app-add-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './add.component.html'
})
export class AddComponentProducts implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private productsService = inject(ProductsService);
  private imageCompressionService = inject(ImageCompressionService);
  private categoryTemplateService = inject(CategoryTemplateService);
  private destroy$ = new Subject<void>();

  @ViewChild('jsonFileInput') jsonFileInput!: ElementRef<HTMLInputElement>;

  productForm!: FormGroup;
  selectedImages: File[] = [];
  imagePreviews: string[] = [];
  categories$: Observable<Category[]> = this.store.select(selectAllCategories);
  
  statusOptions: ProductStatus[] = ['draft', 'active', 'archived', 'out_of_stock'];
  maxImages = 5;
  maxVariantImages = 4;
  allProducts: Product[] = [];
  isGeneratingSku = signal(false);
  isCompressingImages = false;
  compressionProgress = 0;

  // JSON Import related
  isImportingJson = signal(false);
  jsonImportError = signal<string | null>(null);
  jsonImportSuccess = signal<string | null>(null);
  showImportPanel = signal(false);

  // Submission state
  isSubmitting = signal(false);

  // Variant images storage: Map of variant index to images
  variantImages: Map<number, File[]> = new Map();
  variantImagePreviews: Map<number, string[]> = new Map();

  // Category Template related properties
  categoryTemplate = signal<CategoryTemplate | null>(null);
  templateLoading = signal(false);
  templateProductFields = signal<TemplateField[]>([]);
  templateVariantFields = signal<TemplateField[]>([]);
  attributeValidation = signal<AttributeValidationResult | null>(null);
  brandRequired = signal(false);
  skuRequired = signal(false);
  
  // Template inheritance info
  isTemplateInherited = signal(false);
  inheritedFromCategory = signal<{ categoryId: string; categoryName: string } | null>(null);

  // Custom option management for dropdowns - track added custom options per field
  customFieldOptions = signal<Map<string, string[]>>(new Map());
  addingNewOptionFor = signal<string | null>(null);
  newOptionValue = signal<string>('');

  // Helper method to get invalid fields for debugging
  getInvalidFields(): string[] {
    if (!this.productForm) return [];
    const invalidFields: string[] = [];
    Object.keys(this.productForm.controls).forEach(key => {
      const control = this.productForm.get(key);
      if (control?.invalid) {
        invalidFields.push(key);
      }
    });
    return invalidFields;
  }

  /**
   * Format field name for display (e.g., attr_color -> Color, spec_display_resolution -> Display Resolution)
   */
  formatFieldName(fieldName: string): string {
    // Remove prefixes
    let name = fieldName
      .replace(/^attr_/, '')
      .replace(/^spec_[^_]+_/, '');
    
    // Convert camelCase and snake_case to Title Case
    name = name
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase());
    
    return name;
  }

  // ===== Custom Option Management Methods =====
  
  /**
   * Get all options for a field (original + custom added options)
   */
  getFieldOptions(field: TemplateField): string[] {
    const originalOptions = field.options || [];
    const customOptions = this.customFieldOptions().get(field.name) || [];
    return [...originalOptions, ...customOptions];
  }

  /**
   * Get all options for a specification field
   */
  getSpecFieldOptions(groupKey: string, specKey: string, originalOptions: string[] | undefined): string[] {
    const fieldKey = `spec_${groupKey}_${specKey}`;
    const customOptions = this.customFieldOptions().get(fieldKey) || [];
    return [...(originalOptions || []), ...customOptions];
  }

  /**
   * Start adding a new option for a field
   */
  startAddingOption(fieldKey: string): void {
    this.addingNewOptionFor.set(fieldKey);
    this.newOptionValue.set('');
  }

  /**
   * Cancel adding a new option
   */
  cancelAddingOption(): void {
    this.addingNewOptionFor.set(null);
    this.newOptionValue.set('');
  }

  /**
   * Add a custom option to a field
   */
  addCustomOption(fieldKey: string, formControlName: string): void {
    const value = this.newOptionValue().trim();
    if (!value) {
      return;
    }

    // Get current custom options map
    const currentMap = this.customFieldOptions();
    const newMap = new Map(currentMap);
    
    // Get existing custom options for this field
    const existingOptions = newMap.get(fieldKey) || [];
    
    // Check if option already exists
    if (!existingOptions.includes(value)) {
      newMap.set(fieldKey, [...existingOptions, value]);
      this.customFieldOptions.set(newMap);
    }

    // Set the form control value to the new option
    this.productForm.get(formControlName)?.setValue(value);
    
    // Reset the adding state
    this.addingNewOptionFor.set(null);
    this.newOptionValue.set('');
  }

  /**
   * Check if currently adding option for a specific field
   */
  isAddingOptionFor(fieldKey: string): boolean {
    return this.addingNewOptionFor() === fieldKey;
  }

  /**
   * Add a custom option for variant dropdown fields
   */
  addVariantCustomOption(variantIdx: number, fieldName: string, variantGroup: FormGroup): void {
    const value = this.newOptionValue().trim();
    if (!value) {
      return;
    }

    // Get current custom options map
    const currentMap = this.customFieldOptions();
    const newMap = new Map(currentMap);
    
    // Get existing custom options for this field (use field name as key to share across variants)
    const existingOptions = newMap.get(fieldName) || [];
    
    // Check if option already exists
    if (!existingOptions.includes(value)) {
      newMap.set(fieldName, [...existingOptions, value]);
      this.customFieldOptions.set(newMap);
    }

    // Set the variant form control value to the new option
    variantGroup.get('attr_' + fieldName)?.setValue(value);
    
    // Reset the adding state
    this.addingNewOptionFor.set(null);
    this.newOptionValue.set('');
  }

  /**
   * Add a custom option for multiselect variant fields and auto-select it
   */
  addMultiselectCustomOption(variantIdx: number, fieldName: string, variantGroup: FormGroup): void {
    const value = this.newOptionValue().trim();
    if (!value) {
      return;
    }

    // Get current custom options map
    const currentMap = this.customFieldOptions();
    const newMap = new Map(currentMap);
    
    // Get existing custom options for this field
    const existingOptions = newMap.get(fieldName) || [];
    
    // Check if option already exists
    if (!existingOptions.includes(value)) {
      newMap.set(fieldName, [...existingOptions, value]);
      this.customFieldOptions.set(newMap);
    }

    // Auto-select the newly added option
    const control = variantGroup.get('attr_' + fieldName);
    if (control) {
      let currentValue = control.value;
      if (!Array.isArray(currentValue)) {
        currentValue = [];
      }
      if (!currentValue.includes(value)) {
        control.setValue([...currentValue, value]);
        control.markAsTouched();
      }
    }
    
    // Reset the adding state
    this.addingNewOptionFor.set(null);
    this.newOptionValue.set('');
  }

  ngOnInit(): void {
    this.store.dispatch(CategoriesActions.loadCategories());
    this.loadProducts();
    this.initForm();
    this.setupCategoryChangeListener();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Setup listener for category changes to fetch template
   */
  setupCategoryChangeListener(): void {
    this.productForm.get('categoryId')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(categoryId => {
        if (categoryId) {
          this.loadCategoryTemplate(categoryId);
        } else {
          this.clearCategoryTemplate();
        }
      });
  }

  /**
   * Load category template when category is selected
   */
  loadCategoryTemplate(categoryId: string): void {
    this.templateLoading.set(true);
    this.categoryTemplateService.getTemplateByCategoryId(categoryId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (template) => {
          this.categoryTemplate.set(template);
          if (template) {
            // Show all fields (including variant fields) in the main product form
            this.templateProductFields.set(template.fields);
            // Get all variant fields from template (including color, size)
            this.templateVariantFields.set(
              this.categoryTemplateService.getVariantFields(template)
            );
            this.brandRequired.set(template.requiresBrand ?? false);
            this.skuRequired.set(template.requiresSKU ?? false);
            // Set inheritance info
            this.isTemplateInherited.set(template.inherited ?? false);
            this.inheritedFromCategory.set(template.inheritedFrom || null);
            this.updateFormWithTemplate(template);
          } else {
            this.clearCategoryTemplate();
          }
          this.templateLoading.set(false);
        },
        error: () => {
          this.clearCategoryTemplate();
          this.templateLoading.set(false);
        }
      });
  }

  /**
   * Clear category template data
   */
  clearCategoryTemplate(): void {
    this.categoryTemplate.set(null);
    this.templateProductFields.set([]);
    this.templateVariantFields.set([]);
    this.brandRequired.set(false);
    this.skuRequired.set(false);
    this.attributeValidation.set(null);
    this.isTemplateInherited.set(false);
    this.inheritedFromCategory.set(null);
    this.removeAttributeControls();
  }

  /**
   * Update form with template fields
   */
  updateFormWithTemplate(template: CategoryTemplate): void {
    // Remove old attribute controls
    this.removeAttributeControls();

    // Add new controls for flat fields
    const productFields = template.fields;
    for (const field of productFields) {
      const validators = [];
      if (field.required) {
        validators.push(Validators.required);
      }
      // Normalize type to lowercase for consistent comparison
      const fieldType = (field.type || 'text').toLowerCase();
      if (fieldType === 'number') {
        if (field.min !== undefined) {
          validators.push(Validators.min(field.min));
        }
        if (field.max !== undefined) {
          validators.push(Validators.max(field.max));
        }
      }
      // Set proper default value based on field type
      let defaultValue: any = field.defaultValue ?? '';
      if (fieldType === 'boolean') {
        defaultValue = field.defaultValue === true || field.defaultValue === 'true' ? true : false;
      } else if (fieldType === 'number') {
        defaultValue = field.defaultValue ?? 0;
      }
      this.productForm.addControl(
        `attr_${field.name}`,
        new FormControl(defaultValue, validators)
      );
    }

    // Add controls for all specificationGroups/specs
    if (template.specificationGroups && Array.isArray(template.specificationGroups)) {
      for (const group of template.specificationGroups) {
        if (group.specs && Array.isArray(group.specs)) {
          for (const spec of group.specs) {
            const validators = [];
            if (spec.required) {
              validators.push(Validators.required);
            }
            // Normalize type to lowercase for consistent comparison
            const specType = (spec.type || 'text').toLowerCase();
            if (specType === 'number') {
              const validation = (spec as any).validation;
              if (validation?.min !== undefined) {
                validators.push(Validators.min(validation.min));
              }
              if (validation?.max !== undefined) {
                validators.push(Validators.max(validation.max));
              }
            }
            // Use empty string as default value for text/select/boolean, 0 for number
            let defaultValue: any = '';
            if (specType === 'number') {
              defaultValue = 0;
            } else if (specType === 'boolean') {
              defaultValue = false;
            }
            this.productForm.addControl(
              `spec_${group.key}_${spec.key}`,
              new FormControl(defaultValue, validators)
            );
          }
        }
      }
    }

    // Update brand validation if required
    const brandControl = this.productForm.get('brand');
    if (template.requiresBrand) {
      brandControl?.setValidators([Validators.required]);
    } else {
      brandControl?.clearValidators();
    }
    brandControl?.updateValueAndValidity();
  }

  /**
   * Remove dynamic attribute and specification controls from form
   */
  removeAttributeControls(): void {
    const controlNames = Object.keys(this.productForm.controls);
    for (const name of controlNames) {
      if (name.startsWith('attr_') || name.startsWith('spec_')) {
        this.productForm.removeControl(name);
      }
    }
  }

  /**
   * Get current attributes from form (includes both attr_ and spec_ fields)
   */
  getAttributesFromForm(): { [key: string]: any } {
    const attributes: { [key: string]: any } = {};
    
    // Get all product fields from the current template (attr_ prefixed)
    const template = this.categoryTemplate();
    const productFields = template?.fields || [];
    for (const field of productFields) {
      const controlName = `attr_${field.name}`;
      const value = this.productForm.get(controlName)?.value;
      // Always include the field, even if empty
      attributes[field.name] = value !== undefined ? value : '';
    }
    
    // Get all specification group fields (spec_ prefixed)
    const controlNames = Object.keys(this.productForm.controls);
    for (const name of controlNames) {
      if (name.startsWith('spec_')) {
        // Format: spec_groupKey_specKey -> convert to groupKey.specKey or just specKey
        const parts = name.replace('spec_', '').split('_');
        if (parts.length >= 2) {
          const specKey = parts.slice(1).join('_'); // Handle keys with underscores
          const value = this.productForm.get(name)?.value;
          if (value !== '' && value !== null && value !== undefined) {
            attributes[specKey] = value;
          }
        }
      }
    }
    
    return attributes;
  }

  /**
   * Validate attributes before submission
   */
  validateProductAttributes(): boolean {
    const template = this.categoryTemplate();
    if (!template) {
      return true; // No template, no validation needed
    }

    const attributes = this.getAttributesFromForm();
    const brand = this.productForm.get('brand')?.value;
    const result = this.categoryTemplateService.validateAttributes(attributes, template, brand);
    this.attributeValidation.set(result);
    return result.valid;
  }

  loadProducts(): void {
    this.productsService.getAllProducts().subscribe({
      next: (products) => {
        this.allProducts = products;
      },
      error: () => {}
    });
  }

  initForm(): void {
    this.productForm = new FormGroup({
      title: new FormControl('', [Validators.required, Validators.minLength(3)]),
      slug: new FormControl('', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]),
      sku: new FormControl(''),
      shortDescription: new FormControl(''),
      description: new FormControl(''),
      brand: new FormControl(''),
      categoryId: new FormControl('', [Validators.required]),
      tags: new FormControl(''),
      price: new FormControl('', [Validators.required, Validators.min(0)]),
      salePrice: new FormControl('', [Validators.min(0)]),
      mrp: new FormControl('', [Validators.min(0)]),
      costPrice: new FormControl('', [Validators.min(0)]),
      stock: new FormControl(0, [Validators.min(0)]),
      lowStockThreshold: new FormControl(5, [Validators.min(0)]),
      weight: new FormControl('', [Validators.min(0)]),
      dimensionLength: new FormControl('', [Validators.min(0)]),
      dimensionWidth: new FormControl('', [Validators.min(0)]),
      dimensionHeight: new FormControl('', [Validators.min(0)]),
      status: new FormControl('draft', [Validators.required]),
      isFeatured: new FormControl(false),
      flashSale: new FormControl(false),
      discount: new FormControl(0, [Validators.min(0), Validators.max(100)]),
      variants: new FormArray([])
    });

    // Auto-generate slug from title
    this.productForm.get('title')?.valueChanges.subscribe(title => {
      if (title && !this.productForm.get('slug')?.dirty) {
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        this.productForm.patchValue({ slug }, { emitEvent: false });
      }
    });
  }

  get variants(): FormArray {
    return this.productForm.get('variants') as FormArray;
  }

  /**
   * Normalize field type to lowercase for consistent comparison
   */
  normalizeFieldType(type: string | undefined): string {
    return (type || 'text').toLowerCase();
  }

  /**
   * Get variant display name based on attributes
   */
  getVariantDisplayName(variantIdx: number): string {
    const variant = this.variants.at(variantIdx);
    if (!variant) return `Variant ${variantIdx + 1}`;
    
    const attrs: string[] = [];
    const controls = (variant as FormGroup).controls;
    
    // Get all variant fields from template
    const variantFields = this.templateVariantFields();
    
    // First, try to get values from template variant fields
    for (const field of variantFields) {
      const value = variant.get(`attr_${field.name}`)?.value;
      if (value) {
        if (Array.isArray(value)) {
          if (value.length > 0) {
            attrs.push(value.join(', '));
          }
        } else if (typeof value === 'string' && value.trim()) {
          attrs.push(value);
        } else if (typeof value === 'number') {
          attrs.push(String(value));
        }
      }
    }
    
    // If no values from template fields, check all attr_ controls
    if (attrs.length === 0) {
      // Priority order for display
      const priorityAttrs = ['color', 'size', 'storage', 'ram', 'capacity', 'variant', 'option'];
      
      // First try priority attributes
      for (const priorityAttr of priorityAttrs) {
        for (const controlName of Object.keys(controls)) {
          if (controlName.startsWith('attr_')) {
            const attrName = controlName.replace('attr_', '').toLowerCase();
            if (attrName === priorityAttr || attrName.includes(priorityAttr)) {
              const value = controls[controlName].value;
              if (value) {
                if (Array.isArray(value)) {
                  if (value.length > 0) {
                    attrs.push(value.join(', '));
                  }
                } else if (typeof value === 'string' && value.trim()) {
                  attrs.push(value);
                } else if (typeof value === 'number') {
                  attrs.push(String(value));
                }
              }
            }
          }
        }
      }
      
      // If still no values, get any attr_ value that's not empty
      if (attrs.length === 0) {
        for (const controlName of Object.keys(controls)) {
          if (controlName.startsWith('attr_')) {
            const value = controls[controlName].value;
            if (value) {
              if (Array.isArray(value)) {
                if (value.length > 0) {
                  attrs.push(value.join(', '));
                }
              } else if (typeof value === 'string' && value.trim()) {
                attrs.push(value);
              } else if (typeof value === 'number') {
                attrs.push(String(value));
              }
            }
            // Limit to first 3 attributes for display
            if (attrs.length >= 3) break;
          }
        }
      }
    }
    
    if (attrs.length > 0) {
      return attrs.join(' / ');
    }
    
    // Fallback to SKU if no attributes
    const sku = variant.get('sku')?.value;
    if (sku) return sku;
    
    return `Variant ${variantIdx + 1}`;
  }
  addVariant(): void {
    const variantGroup = new FormGroup({
      sku: new FormControl('', [Validators.required]),
      price: new FormControl('', [Validators.required, Validators.min(0)]),
      salePrice: new FormControl('', [Validators.min(0)]),
      mrp: new FormControl('', [Validators.min(0)]),
      additionalPrice: new FormControl(0, [Validators.min(0)]),
      stock: new FormControl(0, [Validators.min(0)]),
      title: new FormControl('', [Validators.required]),
      active: new FormControl(true)
    }) as FormGroup<any>;

    // Add template variant fields dynamically
    const variantFields = this.templateVariantFields();
    for (const field of variantFields) {
      const validators = [];
      if (field.required) {
        validators.push(Validators.required);
      }
      // Normalize field type
      const fieldType = (field.type || 'text').toLowerCase();
      if (fieldType === 'number') {
        if (field.min !== undefined) {
          validators.push(Validators.min(field.min));
        }
        if (field.max !== undefined) {
          validators.push(Validators.max(field.max));
        }
      }
      
      // Set proper default value based on field type
      let defaultValue: any = field.defaultValue ?? '';
      if (fieldType === 'multiselect') {
        defaultValue = [];
      } else if (fieldType === 'boolean') {
        defaultValue = false;
      } else if (fieldType === 'number') {
        defaultValue = field.defaultValue ?? 0;
      }
      variantGroup.addControl(
        `attr_${field.name}`,
        new FormControl(defaultValue, validators)
      );
    }
    
    // Setup SKU validation for this variant
    variantGroup.get('sku')?.valueChanges.subscribe(() => {
      this.validateSkuUniqueness();
    });
    
    this.variants.push(variantGroup);
  }

  /**
   * Check if an option is selected in a multiselect field
   */
  isOptionSelected(variantGroup: FormGroup, fieldName: string, option: string): boolean {
    const control = variantGroup.get(`attr_${fieldName}`);
    const value = control?.value;
    if (Array.isArray(value)) {
      return value.includes(option);
    }
    return false;
  }

  /**
   * Toggle an option in a multiselect field
   */
  toggleMultiSelectOption(variantGroup: FormGroup, fieldName: string, option: string): void {
    const control = variantGroup.get(`attr_${fieldName}`);
    if (!control) return;
    
    let value = control.value;
    if (!Array.isArray(value)) {
      value = [];
    }
    
    const index = value.indexOf(option);
    if (index === -1) {
      // Add option
      value = [...value, option];
    } else {
      // Remove option
      value = value.filter((v: string) => v !== option);
    }
    
    control.setValue(value);
    control.markAsTouched();
  }

  validateSkuUniqueness(): void {
    this.variants.controls.forEach((control) => {
      const skuControl = control.get('sku');
      const skuValue = skuControl?.value?.trim();
      
      if (!skuValue) {
        return;
      }
      
      // Check against existing products
      const existsInDb = this.allProducts.some(product => 
        product.variants?.some(variant => 
          variant.sku?.toUpperCase() === skuValue.toUpperCase()
        )
      );
      
      // Check against other variants in the form
      const existsInForm = this.variants.controls.some(otherControl => {
        if (otherControl === control) return false;
        const otherSku = otherControl.get('sku')?.value?.trim();
        return otherSku && otherSku.toUpperCase() === skuValue.toUpperCase();
      });
      
      if (existsInDb || existsInForm) {
        skuControl?.setErrors({ ...skuControl.errors, skuExists: true });
      } else {
        // Remove skuExists error if it exists
        if (skuControl?.hasError('skuExists')) {
          const errors = { ...skuControl.errors };
          delete errors['skuExists'];
          skuControl?.setErrors(Object.keys(errors).length > 0 ? errors : null);
        }
      }
    });
  }

  getSkuError(variantIndex: number): string | null {
    const skuControl = this.variants.at(variantIndex)?.get('sku');
    if (skuControl?.hasError('required') && skuControl?.touched) {
      return 'SKU is required';
    }
    if (skuControl?.hasError('skuExists')) {
      return 'This SKU already exists';
    }
    return null;
  }

  removeVariant(index: number): void {
    this.variants.removeAt(index);
    // Clean up variant images
    this.variantImages.delete(index);
    this.variantImagePreviews.delete(index);
    // Re-index remaining variant images
    this.reindexVariantImages(index);
  }

  /**
   * Re-index variant images after a variant is removed
   */
  private reindexVariantImages(removedIndex: number): void {
    const newImages = new Map<number, File[]>();
    const newPreviews = new Map<number, string[]>();
    
    this.variantImages.forEach((files, idx) => {
      if (idx > removedIndex) {
        newImages.set(idx - 1, files);
      } else if (idx < removedIndex) {
        newImages.set(idx, files);
      }
    });
    
    this.variantImagePreviews.forEach((previews, idx) => {
      if (idx > removedIndex) {
        newPreviews.set(idx - 1, previews);
      } else if (idx < removedIndex) {
        newPreviews.set(idx, previews);
      }
    });
    
    this.variantImages = newImages;
    this.variantImagePreviews = newPreviews;
  }

  /**
   * Handle variant image selection
   */
  async onVariantImagesSelect(event: Event, variantIndex: number): Promise<void> {
    const files = (event.target as HTMLInputElement).files;
    if (!files) return;

    const currentImages = this.variantImages.get(variantIndex) || [];
    const currentPreviews = this.variantImagePreviews.get(variantIndex) || [];
    const remainingSlots = this.maxVariantImages - currentImages.length;
    const filesToAdd = Array.from(files).slice(0, remainingSlots);

    if (filesToAdd.length === 0) return;

    try {
      // Compress images
      const results = await this.imageCompressionService.compressMultipleImages(
        filesToAdd,
        { maxWidth: 1920, maxHeight: 1920, quality: 0.85, maxSizeMB: 10 }
      );

      const newFiles = [...currentImages];
      const newPreviews = [...currentPreviews];

      for (const result of results) {
        newFiles.push(result.file);
        const preview = await this.imageCompressionService.createPreview(result.file);
        newPreviews.push(preview);
      }

      this.variantImages.set(variantIndex, newFiles);
      this.variantImagePreviews.set(variantIndex, newPreviews);
    } catch (error) {
      // Silently handle compression error
    }

    // Reset input
    (event.target as HTMLInputElement).value = '';
  }

  /**
   * Remove a specific variant image
   */
  removeVariantImage(variantIndex: number, imageIndex: number): void {
    const images = this.variantImages.get(variantIndex);
    const previews = this.variantImagePreviews.get(variantIndex);
    
    if (images && previews) {
      images.splice(imageIndex, 1);
      previews.splice(imageIndex, 1);
      this.variantImages.set(variantIndex, images);
      this.variantImagePreviews.set(variantIndex, previews);
    }
  }

  /**
   * Get variant image previews for display
   */
  getVariantImagePreviews(variantIndex: number): string[] {
    return this.variantImagePreviews.get(variantIndex) || [];
  }

  generateUniqueSku(variantIndex: number): void {
    this.isGeneratingSku.set(true);
    let sku: string = '';
    let isUnique = false;
    
    // Get all existing SKUs from products and variants
    const existingSkus = new Set<string>();
    this.allProducts.forEach(product => {
      if (product.variants && product.variants.length > 0) {
        product.variants.forEach(variant => {
          if (variant.sku) {
            existingSkus.add(variant.sku.toUpperCase());
          }
        });
      }
    });
    
    // Also check SKUs in current form variants
    this.variants.controls.forEach((control, index) => {
      if (index !== variantIndex) {
        const currentSku = control.get('sku')?.value;
        if (currentSku) {
          existingSkus.add(currentSku.toUpperCase());
        }
      }
    });
    
    // Keep generating until we find a unique SKU
    let attempts = 0;
    while (!isUnique && attempts < 100) {
      // Generate format: SKU-BRAND-RANDOM (e.g., SKU-NIKE-A1B2C3)
      const brand = this.productForm.get('brand')?.value || 'PROD';
      const brandPrefix = brand.substring(0, 4).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const random = Math.random().toString(36).substring(2, 8).toUpperCase();
      sku = `SKU-${brandPrefix}-${random}`;
      
      // Check if this SKU already exists
      isUnique = !existingSkus.has(sku);
      attempts++;
    }
    
    // Set the generated SKU in the variant form
    this.variants.at(variantIndex).patchValue({ sku });
    
    setTimeout(() => {
      this.isGeneratingSku.set(false);
    }, 300);
  }

  async onImagesSelect(event: Event): Promise<void> {
    const files = (event.target as HTMLInputElement).files;
    if (files) {
      const remainingSlots = this.maxImages - this.selectedImages.length;
      const filesToAdd = Array.from(files).slice(0, remainingSlots);
      
      if (filesToAdd.length === 0) return;
      
      this.isCompressingImages = true;
      this.compressionProgress = 0;
      
      try {
        // Compress multiple images using service
        const results = await this.imageCompressionService.compressMultipleImages(
          filesToAdd,
          {
            maxWidth: 1920,
            maxHeight: 1920,
            quality: 0.85,
            maxSizeMB: 10
          },
          (progress) => {
            this.compressionProgress = progress;
          }
        );

        // Add compressed files and create previews
        for (const result of results) {
          this.selectedImages.push(result.file);
          const preview = await this.imageCompressionService.createPreview(result.file);
          this.imagePreviews.push(preview);
        }

        this.compressionProgress = 100;
        setTimeout(() => {
          this.isCompressingImages = false;
          this.compressionProgress = 0;
        }, 1000);
      } catch (error) {
        this.isCompressingImages = false;
        this.compressionProgress = 0;
      }
    }
  }

  removeImage(index: number): void {
    this.selectedImages.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }

  parseTagsInput(tagsString: string): string[] {
    return tagsString
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
  }

  parseAttributesInput(attrString: string): { [key: string]: string } {
    const attributes: { [key: string]: string } = {};
    if (!attrString) return attributes;
    
    attrString.split(',').forEach(pair => {
      const [key, value] = pair.split(':').map(s => s.trim());
      if (key && value) {
        attributes[key] = value;
      }
    });
    return attributes;
  }

  /**
   * Save as draft with minimal validation
   */
  saveAsDraft(): void {
    // Only validate title and price for draft
    const title = this.productForm.get('title')?.value?.trim();
    const price = this.productForm.get('price')?.value;

    if (!title || title.length < 3) {
      this.productForm.get('title')?.markAsTouched();
      this.jsonImportError.set('Title is required (minimum 3 characters)');
      setTimeout(() => this.jsonImportError.set(null), 3000);
      return;
    }

    if (price === null || price === undefined || price === '' || price < 0) {
      this.productForm.get('price')?.markAsTouched();
      this.jsonImportError.set('A valid price is required');
      setTimeout(() => this.jsonImportError.set(null), 3000);
      return;
    }

    // Set status to draft
    this.productForm.patchValue({ status: 'draft' });

    // Submit the form bypassing other validations
    this.submitFormData();
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      Object.keys(this.productForm.controls).forEach(key => {
        const control = this.productForm.get(key);
        control?.markAsTouched();
      });
      this.variants.controls.forEach((control) => {
        Object.keys((control as FormGroup).controls).forEach(key => {
          const variantControl = control.get(key);
          variantControl?.markAsTouched();
        });
      });
      return;
    }

    // Validate attributes against template
    if (!this.validateProductAttributes()) {
      // Continue with warnings but stop on errors
      if (this.attributeValidation()?.errors.length) {
        return;
      }
    }

    this.submitFormData();
  }

  /**
   * Common method to submit form data
   */
  private submitFormData(): void {
    this.isSubmitting.set(true);
    
    const formData = new FormData();
    const formValue = this.productForm.value;

    // Add basic fields
    formData.append('title', formValue.title);
    formData.append('slug', formValue.slug || formValue.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
    formData.append('price', (formValue.price || 0).toString());
    formData.append('status', formValue.status || 'draft');
    if (formValue.categoryId) formData.append('categoryId', formValue.categoryId);

    // Add optional fields
    if (formValue.sku) formData.append('sku', formValue.sku);
    if (formValue.shortDescription) formData.append('shortDescription', formValue.shortDescription);
    if (formValue.description) formData.append('description', formValue.description);
    if (formValue.brand) formData.append('brand', formValue.brand);
    if (formValue.salePrice) formData.append('salePrice', formValue.salePrice.toString());
    if (formValue.mrp) formData.append('mrp', formValue.mrp.toString());
    if (formValue.costPrice) formData.append('costPrice', formValue.costPrice.toString());
    if (formValue.stock !== undefined && formValue.stock !== null) formData.append('stock', formValue.stock.toString());
    if (formValue.lowStockThreshold !== undefined && formValue.lowStockThreshold !== null) formData.append('lowStockThreshold', formValue.lowStockThreshold.toString());
    if (formValue.weight) formData.append('weight', formValue.weight.toString());
    
    // Add boolean and numeric flags
    formData.append('isFeatured', formValue.isFeatured ? 'true' : 'false');
    formData.append('flashSale', formValue.flashSale ? 'true' : 'false');
    if (formValue.discount !== undefined && formValue.discount !== null && formValue.discount > 0) {
      formData.append('discount', formValue.discount.toString());
    }
    
    // Add dimensions
    if (formValue.dimensionLength || formValue.dimensionWidth || formValue.dimensionHeight) {
      if (formValue.dimensionLength) formData.append('dimensions[length]', formValue.dimensionLength.toString());
      if (formValue.dimensionWidth) formData.append('dimensions[width]', formValue.dimensionWidth.toString());
      if (formValue.dimensionHeight) formData.append('dimensions[height]', formValue.dimensionHeight.toString());
    }
    
    // Add tags as individual array items
    if (formValue.tags) {
      const tags = this.parseTagsInput(formValue.tags);
      tags.forEach(tag => {
        formData.append('tags[]', tag);
      });
    }

    // Add category-specific attributes
    const attributes = this.getAttributesFromForm();
    if (Object.keys(attributes).length > 0) {
      Object.entries(attributes).forEach(([key, value]) => {
        formData.append(`attributes[${key}]`, String(value));
      });
    }

    // Add images
    this.selectedImages.forEach((image, index) => {
      formData.append('images', image);
    });

    // Add variants as individual array items
    if (this.variants.length > 0) {
      this.variants.value.forEach((variant: any, index: number) => {
        formData.append(`variants[${index}][sku]`, variant.sku);
        formData.append(`variants[${index}][price]`, variant.price.toString());
        if (variant.salePrice) formData.append(`variants[${index}][salePrice]`, variant.salePrice.toString());
        if (variant.mrp) formData.append(`variants[${index}][mrp]`, variant.mrp.toString());
        formData.append(`variants[${index}][additionalPrice]`, (variant.additionalPrice || 0).toString());
        formData.append(`variants[${index}][stock]`, (variant.stock || 0).toString());
        formData.append(`variants[${index}][title]`, variant.title || '');
        formData.append(`variants[${index}][active]`, variant.active.toString());

        // Add all variant attributes (color, size, and other dynamic fields)
        Object.keys(variant).forEach(key => {
          if (key.startsWith('attr_')) {
            const attrName = key.replace('attr_', '');
            const attrValue = variant[key];
            if (attrValue !== '' && attrValue !== null && attrValue !== undefined) {
              // Handle array values (multiselect fields like size)
              if (Array.isArray(attrValue)) {
                if (attrValue.length > 0) {
                  // Send as comma-separated string or JSON array
                  formData.append(`variants[${index}][attributes][${attrName}]`, attrValue.join(','));
                }
              } else {
                formData.append(`variants[${index}][attributes][${attrName}]`, String(attrValue));
              }
            }
          }
        });

        // Add variant-specific images
        const variantImgs = this.variantImages.get(index);
        if (variantImgs && variantImgs.length > 0) {
          variantImgs.forEach((img) => {
            formData.append(`variants[${index}][images]`, img);
          });
        }
      });
    }

    this.store.dispatch(ProductsActions.createProduct({ product: formData }));
    
    // Reset submitting state after a delay (the effect will navigate on success)
    setTimeout(() => {
      this.isSubmitting.set(false);
    }, 5000);
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/products']);
  }

  // ==================== JSON IMPORT FEATURES ====================

  /**
   * Toggle import panel visibility
   */
  toggleImportPanel(): void {
    this.showImportPanel.set(!this.showImportPanel());
    this.jsonImportError.set(null);
    this.jsonImportSuccess.set(null);
  }

  /**
   * Handle JSON file selection
   */
  onJsonFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      this.jsonImportError.set('Please select a valid JSON file');
      return;
    }

    this.isImportingJson.set(true);
    this.jsonImportError.set(null);
    this.jsonImportSuccess.set(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const jsonData = JSON.parse(content) as ProductJsonImport;
        this.populateFormFromJson(jsonData);
        this.jsonImportSuccess.set('Product data imported successfully! Review and adjust as needed.');
        this.isImportingJson.set(false);
      } catch (error) {
        this.jsonImportError.set('Invalid JSON format. Please check your file.');
        this.isImportingJson.set(false);
      }
    };
    reader.onerror = () => {
      this.jsonImportError.set('Failed to read file');
      this.isImportingJson.set(false);
    };
    reader.readAsText(file);

    // Reset file input
    input.value = '';
  }

  /**
   * Populate form from JSON data
   */
  populateFormFromJson(data: ProductJsonImport): void {
    // Generate slug if not provided
    const slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // Handle tags - convert array to comma-separated string
    let tagsString = '';
    if (data.tags) {
      tagsString = Array.isArray(data.tags) ? data.tags.join(', ') : data.tags;
    }

    // Patch main form values
    this.productForm.patchValue({
      title: data.title || '',
      slug: slug,
      sku: data.sku || '',
      shortDescription: data.shortDescription || '',
      description: data.description || '',
      brand: data.brand || '',
      categoryId: data.categoryId || '',
      tags: tagsString,
      price: data.price || 0,
      salePrice: data.salePrice || '',
      mrp: data.mrp || '',
      costPrice: data.costPrice || '',
      stock: data.stock ?? 0,
      lowStockThreshold: data.lowStockThreshold ?? 5,
      weight: data.weight || '',
      dimensionLength: data.dimensions?.length || '',
      dimensionWidth: data.dimensions?.width || '',
      dimensionHeight: data.dimensions?.height || '',
      status: data.status || 'draft',
      isFeatured: data.isFeatured ?? false,
      flashSale: data.flashSale ?? false,
      discount: data.discount ?? 0
    });

    // If categoryId is provided, trigger template load
    if (data.categoryId) {
      this.loadCategoryTemplate(data.categoryId);
      
      // Delay attribute setting to allow template to load
      setTimeout(() => {
        this.populateAttributesFromJson(data.attributes);
      }, 1000);
    }

    // Handle variants
    if (data.variants && data.variants.length > 0) {
      // Clear existing variants
      while (this.variants.length > 0) {
        this.variants.removeAt(0);
      }
      this.variantImages.clear();
      this.variantImagePreviews.clear();

      // Add variants after template loads
      setTimeout(() => {
        data.variants?.forEach((variant, index) => {
          this.addVariant();
          const variantGroup = this.variants.at(index);
          if (variantGroup) {
            variantGroup.patchValue({
              sku: variant.sku || '',
              price: variant.price || 0,
              salePrice: variant.salePrice || '',
              mrp: variant.mrp || '',
              additionalPrice: variant.additionalPrice || 0,
              stock: variant.stock || 0,
              active: variant.active ?? true
            });

            // Set variant attributes
            if (variant.attributes) {
              Object.entries(variant.attributes).forEach(([key, value]) => {
                const control = variantGroup.get(`attr_${key}`);
                if (control) {
                  control.setValue(value);
                }
              });
            }
          }
        });
      }, 1200);
    }

    // Mark slug as dirty so auto-generate doesn't override
    this.productForm.get('slug')?.markAsDirty();
  }

  /**
   * Populate attributes from JSON
   */
  populateAttributesFromJson(attributes?: { [key: string]: any }): void {
    if (!attributes) return;

    Object.entries(attributes).forEach(([key, value]) => {
      const control = this.productForm.get(`attr_${key}`);
      if (control) {
        control.setValue(value);
      }
    });
  }

  /**
   * Download sample JSON template
   */
  downloadSampleJson(): void {
    const sampleJson: ProductJsonImport = {
      title: "Sample Product Title",
      slug: "sample-product-title",
      shortDescription: "Brief description of the product",
      description: "Detailed product description with all features and benefits",
      brand: "Brand Name",
      categoryId: "", // Fill with actual category ID
      tags: ["tag1", "tag2", "electronics"],
      price: 999,
      salePrice: 799,
      mrp: 1299,
      costPrice: 500,
      stock: 100,
      lowStockThreshold: 10,
      weight: 0.5,
      dimensions: {
        length: 20,
        width: 15,
        height: 5
      },
      status: "draft",
      isFeatured: false,
      flashSale: false,
      discount: 10,
      attributes: {
        color: "Black",
        material: "Plastic",
        warranty: "1 Year"
      },
      variants: [
        {
          sku: "SKU-VARIANT-001",
          price: 999,
          salePrice: 799,
          stock: 50,
          active: true,
          attributes: {
            color: "Black",
            size: "Medium"
          }
        },
        {
          sku: "SKU-VARIANT-002",
          price: 1099,
          salePrice: 899,
          stock: 50,
          active: true,
          attributes: {
            color: "White",
            size: "Large"
          }
        }
      ]
    };

    const blob = new Blob([JSON.stringify(sampleJson, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product-template.json';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  /**
   * Apply quick fill template
   */
  applyQuickTemplate(template: 'basic' | 'clothing' | 'electronics' | 'food'): void {
    const templates: { [key: string]: Partial<ProductJsonImport> } = {
      basic: {
        status: 'draft',
        stock: 100,
        lowStockThreshold: 10,
        isFeatured: false,
        flashSale: false,
        discount: 0
      },
      clothing: {
        status: 'draft',
        stock: 50,
        lowStockThreshold: 5,
        weight: 0.3,
        dimensions: { length: 30, width: 25, height: 5 },
        attributes: {
          material: '',
          careInstructions: 'Machine wash cold'
        }
      },
      electronics: {
        status: 'draft',
        stock: 25,
        lowStockThreshold: 5,
        weight: 0.5,
        attributes: {
          warranty: '1 Year',
          powerInput: '220V'
        }
      },
      food: {
        status: 'draft',
        stock: 200,
        lowStockThreshold: 20,
        weight: 0.25,
        attributes: {
          shelfLife: '',
          storageInstructions: 'Store in cool dry place'
        }
      }
    };

    const templateData = templates[template];
    if (templateData) {
      this.productForm.patchValue({
        status: templateData.status,
        stock: templateData.stock,
        lowStockThreshold: templateData.lowStockThreshold,
        weight: templateData.weight || '',
        dimensionLength: templateData.dimensions?.length || '',
        dimensionWidth: templateData.dimensions?.width || '',
        dimensionHeight: templateData.dimensions?.height || '',
        isFeatured: templateData.isFeatured ?? false,
        flashSale: templateData.flashSale ?? false,
        discount: templateData.discount ?? 0
      });

      // Apply template attributes if template is loaded
      if (templateData.attributes) {
        setTimeout(() => {
          this.populateAttributesFromJson(templateData.attributes);
        }, 100);
      }

      this.jsonImportSuccess.set(`${template.charAt(0).toUpperCase() + template.slice(1)} template applied!`);
      setTimeout(() => this.jsonImportSuccess.set(null), 3000);
    }
  }

  /**
   * Clear all form data
   */
  clearForm(): void {
    this.productForm.reset({
      status: 'draft',
      stock: 0,
      lowStockThreshold: 5,
      isFeatured: false,
      flashSale: false,
      discount: 0
    });

    // Clear variants
    while (this.variants.length > 0) {
      this.variants.removeAt(0);
    }
    this.variantImages.clear();
    this.variantImagePreviews.clear();

    // Clear images
    this.selectedImages = [];
    this.imagePreviews = [];

    // Clear template
    this.clearCategoryTemplate();

    this.jsonImportSuccess.set('Form cleared!');
    setTimeout(() => this.jsonImportSuccess.set(null), 2000);
  }
}
