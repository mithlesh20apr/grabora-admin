import { Component, OnInit, OnDestroy, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormArray, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subject, filter, skip, take, takeUntil } from 'rxjs';
import { Product, ProductStatus, ProductVariant } from '../../../../../core/models/products.model';
import { Category } from '../../../../../core/models/categories.model';
import { CategoryTemplate, TemplateField, AttributeValidationResult } from '../../../../../core/models/category-template.model';
import { CategoryTemplateService } from '../../../../../core/services/category-template.service';
import { ImageCompressionService } from '../../../../../core/services/image-compression.service';
import * as ProductsActions from '../../../../../state/products/products.actions';
import { selectAllCategories } from '../../../../../state/category/categories.selectors';
import { selectCurrentProduct } from '../../../../../state/products/products.selector';
import * as CategoriesActions from '../../../../../state/category/categories.actions';

@Component({
  selector: 'app-edit-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './edit.component.html',
  styleUrls: ['./edit.component.css']
})
export class EditComponentProducts implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private categoryTemplateService = inject(CategoryTemplateService);
  private imageCompressionService = inject(ImageCompressionService);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();

  productForm!: FormGroup;
  selectedImages: File[] = [];
  imagePreviews: string[] = [];
  existingImages: string[] = [];
  categories$: Observable<Category[]> = this.store.select(selectAllCategories);
  currentProduct: Product | null = null;
  productId: string = '';
  
  statusOptions: ProductStatus[] = ['draft', 'active', 'archived', 'out_of_stock'];
  maxImages = 5;
  maxVariantImages = 4;
  isLoading = true;
  isCompressingImages = false;
  compressionProgress = 0;

  // Variant images storage
  variantImages: Map<number, File[]> = new Map();
  variantImagePreviews: Map<number, string[]> = new Map();
  existingVariantImages: Map<number, string[]> = new Map();

  // Category Template related properties
  categoryTemplate = signal<CategoryTemplate | null>(null);
  templateLoading = signal(false);
  templateProductFields = signal<TemplateField[]>([]);
  templateVariantFields = signal<TemplateField[]>([]);
  attributeValidation = signal<AttributeValidationResult | null>(null);
  brandRequired = signal(false);
  skuRequired = signal(false);
  
  // Flag to prevent race condition during initial load
  private initialTemplateLoaded = false;
  
  // Template inheritance info
  isTemplateInherited = signal(false);
  inheritedFromCategory = signal<{ categoryId: string; categoryName: string } | null>(null);

  // Custom option management for dropdowns
  customFieldOptions = signal<Map<string, string[]>>(new Map());
  addingNewOptionFor = signal<string | null>(null);
  newOptionValue = signal<string>('');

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

  ngOnInit(): void {
    this.store.dispatch(CategoriesActions.loadCategories());
    this.productId = this.route.snapshot.paramMap.get('id') || '';
    
    if (this.productId) {
      // Dispatch action to load product by ID - this calls GET /products/:id
      this.store.dispatch(ProductsActions.loadProductById({ id: this.productId }));
      
      // Listen for the loaded product from currentProduct state
      this.store.select(selectCurrentProduct)
        .pipe(
          filter(product => !!product && (product._id === this.productId || product.id === this.productId)),
          take(1)
        )
        .subscribe(product => {
          this.currentProduct = product as Product;
          this.isLoading = false;
          this.initForm();
          this.populateFormBasicFields();
          this.setupCategoryChangeListener();
          // Load template for existing category - variants will be populated after template loads
          const categoryId = this.getCategoryId(this.currentProduct?.categoryId);
          if (categoryId) {
            this.loadCategoryTemplate(categoryId, true);
          } else {
            // No category template, populate variants without template fields
            this.populateExistingVariants();
          }
        });
    } else {
      this.isLoading = false;
      this.initForm();
      this.setupCategoryChangeListener();
    }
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
      .pipe(
        skip(1), // Skip the initial value set by populateFormBasicFields
        takeUntil(this.destroy$)
      )
      .subscribe(categoryId => {
        if (categoryId) {
          // Only reload if this is a user-initiated change (not initial load)
          if (this.initialTemplateLoaded) {
            this.loadCategoryTemplate(categoryId, false);
          }
        } else {
          this.clearCategoryTemplate();
        }
      });
  }

  /**
   * Load category template when category is selected
   */
  loadCategoryTemplate(categoryId: string, populateExisting: boolean = false): void {
    this.templateLoading.set(true);
    this.categoryTemplateService.getTemplateByCategoryId(categoryId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (template) => {
          this.categoryTemplate.set(template);
          if (template) {
            this.brandRequired.set(template.requiresBrand ?? false);
            this.skuRequired.set(template.requiresSKU ?? false);
            // Set inheritance info
            this.isTemplateInherited.set(template.inherited ?? false);
            this.inheritedFromCategory.set(template.inheritedFrom || null);
            
            // IMPORTANT: Add form controls BEFORE setting signals
            // This ensures controls exist when Angular renders the template
            this.updateFormWithTemplate(template);
            
            // Populate existing attribute values BEFORE setting signals
            if (populateExisting && this.currentProduct?.attributes) {
              this.populateAttributeValues(this.currentProduct.attributes);
            }
            
            // NOW set the template field signals - this triggers Angular to render the HTML
            // At this point, all controls exist and have values populated
            this.templateProductFields.set(
              this.categoryTemplateService.getProductFields(template)
            );
            this.templateVariantFields.set(
              this.categoryTemplateService.getVariantFields(template)
            );
            
            // Trigger change detection to update the view
            this.cdr.detectChanges();
            
            // Populate existing variants after template is loaded
            if (populateExisting) {
              this.populateExistingVariants();
            }
          } else {
            this.clearCategoryTemplate();
            // Still populate variants even without template
            if (populateExisting) {
              this.populateExistingVariants();
            }
          }
          this.templateLoading.set(false);
          this.initialTemplateLoaded = true;
        },
        error: () => {
          this.clearCategoryTemplate();
          // Still populate variants on error
          if (populateExisting) {
            this.populateExistingVariants();
          }
          this.templateLoading.set(false);
        }
      });
  }

  /**
   * Extract category ID from categoryId field (handles both string and populated object)
   */
  getCategoryId(categoryId: any): string {
    if (!categoryId) return '';
    if (typeof categoryId === 'string') return categoryId;
    // Handle populated object { _id: '...', name: '...' }
    return categoryId._id || categoryId.id || '';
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

    // Add new controls based on template
    const productFields = this.categoryTemplateService.getProductFields(template);
    for (const field of productFields) {
      const validators = [];
      if (field.required) {
        validators.push(Validators.required);
      }
      if (field.type === 'number') {
        if (field.min !== undefined) {
          validators.push(Validators.min(field.min));
        }
        if (field.max !== undefined) {
          validators.push(Validators.max(field.max));
        }
      }
      
      // Set proper default value based on field type
      let defaultValue: any = field.defaultValue ?? '';
      if (field.type === 'boolean') {
        defaultValue = field.defaultValue === true || field.defaultValue === 'true' ? true : false;
      } else if (field.type === 'number') {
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
   * Normalize a key for comparison by removing underscores, converting to lowercase
   * This allows matching between camelCase and snake_case (e.g., modelName vs model_name)
   */
  normalizeKeyForComparison(key: string): string {
    return key.toLowerCase().replace(/_/g, '');
  }

  /**
   * Populate attribute values from existing product (handles both attr_ and spec_ fields)
   */
  populateAttributeValues(attributes: { [key: string]: any }): void {
    if (!attributes) return;
    
    const attrSpecControls = Object.keys(this.productForm.controls).filter(c => c.startsWith('attr_') || c.startsWith('spec_'));
    
    for (const [key, value] of Object.entries(attributes)) {
      // Convert boolean strings to actual booleans
      let convertedValue = value;
      if (value === 'true') convertedValue = true;
      else if (value === 'false') convertedValue = false;
      
      const keyNormalized = this.normalizeKeyForComparison(key);
      let control: any = null;
      let matchedControlName = '';
      
      // Try exact match first
      control = this.productForm.get(`attr_${key}`);
      if (control) {
        matchedControlName = `attr_${key}`;
      }
      
      // Try normalized matching for attr_ controls
      if (!control) {
        const controlNames = Object.keys(this.productForm.controls);
        for (const controlName of controlNames) {
          if (controlName.startsWith('attr_')) {
            const controlKeyPart = controlName.substring(5); // Remove 'attr_' prefix
            if (this.normalizeKeyForComparison(controlKeyPart) === keyNormalized) {
              control = this.productForm.get(controlName);
              matchedControlName = controlName;
              break;
            }
          }
        }
      }
      
      if (control) {
        control.setValue(convertedValue, { emitEvent: false });
        control.markAsDirty();
        control.updateValueAndValidity({ emitEvent: false });
        continue;
      }
      
      // Try to find matching spec_ control (normalized matching)
      // Spec controls are named spec_groupKey_specKey, so we need to search
      const controlNames = Object.keys(this.productForm.controls);
      for (const controlName of controlNames) {
        if (controlName.startsWith('spec_')) {
          // Extract the specKey part (after the last underscore in the pattern spec_groupKey_specKey)
          const parts = controlName.split('_');
          if (parts.length >= 3) {
            // The spec key is everything after the second underscore
            const specKey = parts.slice(2).join('_');
            if (this.normalizeKeyForComparison(specKey) === keyNormalized) {
              control = this.productForm.get(controlName);
              if (control) {
                matchedControlName = controlName;
                control.setValue(convertedValue, { emitEvent: false });
                control.markAsDirty();
                control.updateValueAndValidity({ emitEvent: false });
                break;
              }
            }
          }
        }
      }
    }
    
    // Force form to update
    this.productForm.updateValueAndValidity({ emitEvent: false });
  }

  /**
   * Get all invalid fields in the form
   */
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
    const controlNames = Object.keys(this.productForm.controls);
    
    // Collect attr_ prefixed fields
    for (const name of controlNames) {
      if (name.startsWith('attr_')) {
        const fieldName = name.replace('attr_', '');
        const value = this.productForm.get(name)?.value;
        if (value !== '' && value !== null && value !== undefined) {
          attributes[fieldName] = value;
        }
      }
    }
    
    // Collect spec_ prefixed fields (specification groups)
    for (const name of controlNames) {
      if (name.startsWith('spec_')) {
        // Format: spec_groupKey_specKey -> convert to specKey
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

    // Auto-generate slug from title only if not editing
    this.productForm.get('title')?.valueChanges.subscribe(title => {
      if (title && !this.productForm.get('slug')?.dirty && !this.currentProduct) {
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        this.productForm.patchValue({ slug }, { emitEvent: false });
      }
    });
  }

  /**
   * Populate basic form fields (without variants)
   */
  populateFormBasicFields(): void {
    if (this.currentProduct) {
      // Extract categoryId (handles both string and populated object)
      const categoryId = this.getCategoryId(this.currentProduct.categoryId);
      
      this.productForm.patchValue({
        title: this.currentProduct.title,
        slug: this.currentProduct.slug || '',
        sku: this.currentProduct.sku || '',
        shortDescription: this.currentProduct.shortDescription || '',
        description: this.currentProduct.description || '',
        brand: this.currentProduct.brand || '',
        categoryId: categoryId,
        tags: this.currentProduct.tags?.join(', ') || '',
        price: this.currentProduct.price,
        salePrice: this.currentProduct.salePrice || '',
        mrp: this.currentProduct.mrp || '',
        costPrice: this.currentProduct.costPrice || '',
        stock: this.currentProduct.stock || 0,
        lowStockThreshold: this.currentProduct.lowStockThreshold || 5,
        weight: this.currentProduct.weight || '',
        dimensionLength: this.currentProduct.dimensions?.length || '',
        dimensionWidth: this.currentProduct.dimensions?.width || '',
        dimensionHeight: this.currentProduct.dimensions?.height || '',
        status: this.currentProduct.status || 'draft',
        isFeatured: this.currentProduct.isFeatured || false,
        flashSale: this.currentProduct.flashSale || false,
        discount: this.currentProduct.discount || 0
      });

      // Load existing images
      if (this.currentProduct.images && this.currentProduct.images.length > 0) {
        this.existingImages = [...this.currentProduct.images];
        this.imagePreviews = [...this.currentProduct.images];
      }
    }
  }

  /**
   * Populate existing variants (called after template is loaded)
   */
  populateExistingVariants(): void {
    if (!this.currentProduct?.variants || this.currentProduct.variants.length === 0) {
      return;
    }

    // Clear any existing variants first
    while (this.variants.length) {
      this.variants.removeAt(0);
    }

    this.currentProduct.variants.forEach((variant, index) => {
      const variantGroup = new FormGroup({
        sku: new FormControl(variant.sku, [Validators.required]),
        price: new FormControl(variant.price, [Validators.required, Validators.min(0)]),
        salePrice: new FormControl(variant.salePrice || '', [Validators.min(0)]),
        mrp: new FormControl(variant.mrp || '', [Validators.min(0)]),
        additionalPrice: new FormControl(variant.additionalPrice || 0, [Validators.min(0)]),
        stock: new FormControl(variant.stock || 0, [Validators.min(0)]),
        title: new FormControl(variant.title || '', [Validators.required]),
        active: new FormControl(variant.active !== false)
      }) as FormGroup<any>;
      
      // Add template variant fields dynamically and populate existing values
      const variantFields = this.templateVariantFields();
      for (const field of variantFields) {
        const validators: any[] = [];
        if (field.required) {
          validators.push(Validators.required);
        }
        
        // Get existing value from variant attributes - try exact match first, then case-insensitive
        let existingValue: any = '';
        if (variant.attributes) {
          // Try exact match first
          if (variant.attributes[field.name] !== undefined) {
            existingValue = variant.attributes[field.name];
          } else {
            // Try case-insensitive match
            const fieldNameLower = field.name.toLowerCase();
            for (const [key, val] of Object.entries(variant.attributes)) {
              if (key.toLowerCase() === fieldNameLower) {
                existingValue = val;
                break;
              }
            }
          }
        }
        
        // Convert boolean strings to actual booleans
        if (existingValue === 'true') existingValue = true;
        else if (existingValue === 'false') existingValue = false;
        
        // Normalize field type for comparison
        const fieldType = (field.type || 'text').toLowerCase();
        
        // For multiselect fields (like size), convert comma-separated string to array
        if (fieldType === 'multiselect') {
          if (typeof existingValue === 'string' && existingValue) {
            existingValue = existingValue.split(',').map((s: string) => s.trim());
          } else if (!Array.isArray(existingValue)) {
            existingValue = [];
          }
        }
        
        // For boolean fields, ensure proper boolean value
        if (fieldType === 'boolean') {
          existingValue = existingValue === true || existingValue === 'true';
        }
        
        variantGroup.addControl(
          `attr_${field.name}`,
          new FormControl(existingValue, validators)
        );
      }
      
      this.variants.push(variantGroup);
      
      // Load existing variant images
      if (variant.images && variant.images.length > 0) {
        this.existingVariantImages.set(index, [...variant.images]);
        this.variantImagePreviews.set(index, [...variant.images]);
      }
    });
  }

  get variants(): FormArray {
    return this.productForm.get('variants') as FormArray;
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
      
      // For multiselect fields (like size), use array as default value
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

  removeVariant(index: number): void {
    this.variants.removeAt(index);
    // Clean up variant images
    this.variantImages.delete(index);
    this.variantImagePreviews.delete(index);
    this.existingVariantImages.delete(index);
    // Re-index remaining variant images
    this.reindexVariantImages(index);
  }

  /**
   * Re-index variant images after a variant is removed
   */
  private reindexVariantImages(removedIndex: number): void {
    const newImages = new Map<number, File[]>();
    const newPreviews = new Map<number, string[]>();
    const newExisting = new Map<number, string[]>();
    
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
    
    this.existingVariantImages.forEach((images, idx) => {
      if (idx > removedIndex) {
        newExisting.set(idx - 1, images);
      } else if (idx < removedIndex) {
        newExisting.set(idx, images);
      }
    });
    
    this.variantImages = newImages;
    this.variantImagePreviews = newPreviews;
    this.existingVariantImages = newExisting;
  }

  /**
   * Handle variant image selection
   */
  async onVariantImagesSelect(event: Event, variantIndex: number): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (!files) return;

    const currentPreviews = this.variantImagePreviews.get(variantIndex) || [];
    const currentFiles = this.variantImages.get(variantIndex) || [];
    const remainingSlots = this.maxVariantImages - currentPreviews.length;
    const filesToAdd = Array.from(files).slice(0, remainingSlots);

    if (filesToAdd.length === 0) return;

    try {
      // Compress images using the service
      const results = await this.imageCompressionService.compressMultipleImages(
        filesToAdd,
        { maxWidth: 1920, maxHeight: 1920, quality: 0.85, maxSizeMB: 10 }
      );

      const newFiles = [...currentFiles];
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

    input.value = '';
  }

  /**
   * Remove a specific variant image
   */
  removeVariantImage(variantIndex: number, imageIndex: number): void {
    const previews = this.variantImagePreviews.get(variantIndex) || [];
    const existingImages = this.existingVariantImages.get(variantIndex) || [];
    const newFiles = this.variantImages.get(variantIndex) || [];
    
    const existingCount = existingImages.length;
    
    if (imageIndex < existingCount) {
      // Remove from existing images
      existingImages.splice(imageIndex, 1);
      this.existingVariantImages.set(variantIndex, existingImages);
    } else {
      // Remove from new files
      const newFileIndex = imageIndex - existingCount;
      newFiles.splice(newFileIndex, 1);
      this.variantImages.set(variantIndex, newFiles);
    }
    
    previews.splice(imageIndex, 1);
    this.variantImagePreviews.set(variantIndex, previews);
  }

  /**
   * Get variant image previews for display
   */
  getVariantImagePreviews(variantIndex: number): string[] {
    return this.variantImagePreviews.get(variantIndex) || [];
  }

  async onImagesSelect(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    
    if (files) {
      const remainingSlots = this.maxImages - this.imagePreviews.length;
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
      
      // Reset input to allow selecting the same files again if needed
      input.value = '';
    }
  }

  removeImage(index: number): void {
    const existingCount = this.existingImages.length;
    
    if (index < existingCount) {
      // Removing an existing image
      this.existingImages.splice(index, 1);
    } else {
      // Removing a newly uploaded image
      const newImageIndex = index - existingCount;
      this.selectedImages.splice(newImageIndex, 1);
    }
    
    this.imagePreviews.splice(index, 1);
  }

  parseTagsInput(tagsString: string): string[] {
    return tagsString
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      Object.keys(this.productForm.controls).forEach(key => {
        this.productForm.get(key)?.markAsTouched();
      });
      this.variants.controls.forEach(control => {
        Object.keys((control as FormGroup).controls).forEach(key => {
          control.get(key)?.markAsTouched();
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

    const formData = new FormData();
    const formValue = this.productForm.value;

    // Add basic fields
    formData.append('title', formValue.title);
    formData.append('slug', formValue.slug);
    formData.append('price', formValue.price.toString());
    formData.append('status', formValue.status);
    formData.append('categoryId', formValue.categoryId);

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
    if (formValue.discount !== undefined && formValue.discount !== null) {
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

    // Add existing images that weren't removed
    this.existingImages.forEach(imageUrl => {
      formData.append('existingImages[]', imageUrl);
    });

    // Add new images
    this.selectedImages.forEach((image) => {
      formData.append('images', image);
    });

    // Add variants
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
                  // Send as comma-separated string
                  formData.append(`variants[${index}][attributes][${attrName}]`, attrValue.join(','));
                }
              } else {
                formData.append(`variants[${index}][attributes][${attrName}]`, String(attrValue));
              }
            }
          }
        });

        // Add existing variant images that weren't removed
        const existingVarImages = this.existingVariantImages.get(index);
        if (existingVarImages && existingVarImages.length > 0) {
          existingVarImages.forEach(imgUrl => {
            formData.append(`variants[${index}][existingImages][]`, imgUrl);
          });
        }

        // Add new variant images
        const newVarImages = this.variantImages.get(index);
        if (newVarImages && newVarImages.length > 0) {
          newVarImages.forEach(img => {
            formData.append(`variants[${index}][images]`, img);
          });
        }
      });
    }

    // Pass FormData directly with id metadata
    const updatedProduct: any = formData;
    updatedProduct._id = this.productId;
    updatedProduct.id = this.productId;

    this.store.dispatch(ProductsActions.updateProduct({ product: updatedProduct }));
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/products']);
  }
}
