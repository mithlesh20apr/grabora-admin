import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { 
  CategoryTemplate, 
  CategoryTemplateResponse,
  TemplateField,
  AttributeValidationResult,
  AttributeValidationError,
  AttributeValidationWarning
} from '../models/category-template.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryTemplateService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}category-templates`;

  // Cache for templates to avoid repeated API calls
  private templateCache = new Map<string, CategoryTemplate>();

  /**
   * Get template for a specific category
   * @param categoryId - The category ID
   * @returns Observable<CategoryTemplate | null>
   */
  getTemplateByCategoryId(categoryId: string): Observable<CategoryTemplate | null> {
    // Clear cache to always get fresh data (can be removed in production)
    this.templateCache.delete(categoryId);
    
    // Check cache first
    if (this.templateCache.has(categoryId)) {
      return of(this.templateCache.get(categoryId)!);
    }

    return this.http.get<any>(`${this.apiUrl}/${categoryId}`).pipe(
      map((res: any) => {
        // API response structure: { success: true, data: { ... template data ... } }
        const rawTemplate = res?.data;
        if (rawTemplate) {
          // Map API response to our model structure
          const template = this.mapApiResponseToTemplate(rawTemplate);
          this.templateCache.set(categoryId, template);
          return template;
        }
        return null;
      }),
      catchError(() => {
        return of(null);
      })
    );
  }

  /**
   * Map API response to CategoryTemplate model
   * API uses 'attributes' with 'key'/'name', we use 'fields' with 'name'/'label'
   */
  private mapApiResponseToTemplate(apiResponse: any): CategoryTemplate {
    const fields: TemplateField[] = (apiResponse.attributes || []).map((attr: any) => {
      // Determine the field type
      let fieldType = this.mapFieldType(attr.type);

      // Size field with options should be multiselect to allow multiple selections
      const fieldName = (attr.key || attr.name || '').toLowerCase();
      if (fieldName === 'size' && attr.options && attr.options.length > 0) {
        fieldType = 'multiselect';
      } else if (attr.options && attr.options.length > 0 && fieldType === 'text') {
        // Other fields with options become single select
        fieldType = 'select';
      }

      return {
        name: attr.key || attr.name,           // Use 'key' as the field name/identifier
        label: attr.name,                      // Use 'name' as the display label
        type: fieldType,                       // Map field type
        required: attr.required ?? false,
        placeholder: attr.placeholder || '',
        options: attr.options || [],
        min: attr.validation?.min ?? attr.min,
        max: attr.validation?.max ?? attr.max,
        step: attr.validation?.step ?? attr.step,
        defaultValue: attr.defaultValue,
        isVariant: attr.isVariant ?? false,
        isFilterable: attr.isFilterable ?? false,
        unit: attr.unit || '',
        helpText: attr.helpText || attr.description || '',
        validation: attr.validation ? { ...attr.validation } : undefined,
        specGroup: attr.specGroup || '',
        priority: attr.priority,
        _id: attr._id
      };
    });

    // variantAttributes from API is an array of strings (keys), not objects
    // We need to resolve these keys to the actual attribute objects from fields
    const variantAttributeKeys: string[] = apiResponse.variantAttributes || [];
    const variantAttributes: TemplateField[] = fields.filter(field => 
      variantAttributeKeys.includes(field.name) || field.isVariant === true
    );

    return {
      _id: apiResponse._id,
      categoryId: apiResponse.categoryId,
      categoryName: apiResponse.categoryName,
      status: apiResponse.status || 'active',
      requiresBrand: apiResponse.requiresBrand ?? false,
      requiresSKU: apiResponse.requiresSKU ?? false,
      fields: fields,
      createdAt: apiResponse.createdAt,
      updatedAt: apiResponse.updatedAt,
      // Additional template data
      variantAttributeKeys: variantAttributeKeys,
      variantAttributes: variantAttributes,
      specificationGroups: apiResponse.specificationGroups || [],
      suggestedHighlights: apiResponse.suggestedHighlights || [],
      defaultInTheBox: apiResponse.defaultInTheBox || [],
      warrantyOptions: apiResponse.warrantyOptions || [],
      seoTitleFormat: apiResponse.seoTitleFormat || '',
      // Inheritance fields
      inherited: apiResponse.inherited ?? false,
      inheritedFrom: apiResponse.inheritedFrom || null,
      inheritanceChain: apiResponse.inheritanceChain || []
    };
  }

  /**
   * Map API field type to our TemplateFieldType
   */
  private mapFieldType(apiType: string): 'text' | 'number' | 'select' | 'multiselect' | 'boolean' | 'textarea' {
    switch (apiType?.toLowerCase()) {
      case 'number':
        return 'number';
      case 'select':
      case 'color':
        return 'select';
      case 'multiselect':
      case 'size':
        return 'multiselect';
      case 'boolean':
        return 'boolean';
      case 'textarea':
      case 'longtext':
        return 'textarea';
      case 'text':
      default:
        return 'text';
    }
  }

  /**
   * Get all category templates
   * @returns Observable<CategoryTemplate[]>
   */
  getAllTemplates(): Observable<CategoryTemplate[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map((res: any) => {
        const templates = res?.data?.templates || res?.data || res;
        return templates as CategoryTemplate[];
      })
    );
  }

  /**
   * Create a new category template
   * @param template - Template data
   * @returns Observable<CategoryTemplate>
   */
  createTemplate(template: Partial<CategoryTemplate>): Observable<CategoryTemplate> {
    return this.http.post<any>(this.apiUrl, template).pipe(
      map((res: any) => {
        const created = res?.data?.template || res?.data || res;
        if (created.categoryId) {
          this.templateCache.set(created.categoryId, created);
        }
        return created as CategoryTemplate;
      })
    );
  }

  /**
   * Update an existing category template
   * @param categoryId - Category ID
   * @param template - Updated template data
   * @returns Observable<CategoryTemplate>
   */
  updateTemplate(categoryId: string, template: Partial<CategoryTemplate>): Observable<CategoryTemplate> {
    return this.http.put<any>(`${this.apiUrl}/${categoryId}`, template).pipe(
      map((res: any) => {
        const updated = res?.data?.template || res?.data || res;
        this.templateCache.set(categoryId, updated);
        return updated as CategoryTemplate;
      })
    );
  }

  /**
   * Delete a category template
   * @param categoryId - Category ID
   * @returns Observable<any>
   */
  deleteTemplate(categoryId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${categoryId}`).pipe(
      map((res: any) => {
        this.templateCache.delete(categoryId);
        return res;
      })
    );
  }

  /**
   * Clear template cache
   */
  clearCache(): void {
    this.templateCache.clear();
  }

  /**
   * Remove specific template from cache
   * @param categoryId - Category ID to remove from cache
   */
  removeFromCache(categoryId: string): void {
    this.templateCache.delete(categoryId);
  }

  /**
   * Validate product attributes against a template
   * @param attributes - Product attributes object
   * @param template - Category template
   * @param brand - Product brand (for requiresBrand check)
   * @returns AttributeValidationResult
   */
  validateAttributes(
    attributes: { [key: string]: any },
    template: CategoryTemplate,
    brand?: string
  ): AttributeValidationResult {
    const errors: AttributeValidationError[] = [];
    const warnings: AttributeValidationWarning[] = [];

    // Check if brand is required
    if (template.requiresBrand && (!brand || brand.trim() === '')) {
      errors.push({
        field: 'brand',
        message: 'Brand is required for this category'
      });
    }

    // Validate each field in the template (if fields exist)
    // Skip variant fields - they are validated at variant level, not product level
    const fields = (template.fields || []).filter(f => !f.isVariant);
    for (const field of fields) {
      const value = attributes[field.name];

      // Check required fields
      if (field.required && (value === undefined || value === null || value === '')) {
        errors.push({
          field: field.name,
          message: `${field.label} is required`
        });
        continue;
      }

      // Skip further validation if value is empty and not required
      if (value === undefined || value === null || value === '') {
        continue;
      }

      // Type-specific validation
      switch (field.type) {
        case 'number':
          if (typeof value !== 'number' && isNaN(Number(value))) {
            errors.push({
              field: field.name,
              message: `${field.label} must be a number`
            });
          } else {
            const numValue = Number(value);
            if (field.min !== undefined && numValue < field.min) {
              errors.push({
                field: field.name,
                message: `${field.label} must be at least ${field.min}`
              });
            }
            if (field.max !== undefined && numValue > field.max) {
              errors.push({
                field: field.name,
                message: `${field.label} must be at most ${field.max}`
              });
            }
          }
          break;

        case 'select':
          if (field.options && field.options.length > 0) {
            if (!field.options.includes(value)) {
              warnings.push({
                field: field.name,
                message: `"${value}" is not a standard option for ${field.label}`
              });
            }
          }
          break;

        case 'boolean':
          if (typeof value !== 'boolean' && value !== 'true' && value !== 'false') {
            errors.push({
              field: field.name,
              message: `${field.label} must be true or false`
            });
          }
          break;
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Get variant fields from a template
   * Uses the dedicated variantAttributes array if available, otherwise falls back to isVariant filter
   * @param template - Category template
   * @returns TemplateField[] - Variant-specific fields
   */
  getVariantFields(template: CategoryTemplate): TemplateField[] {
    // Prefer the dedicated variantAttributes array from API
    if (template?.variantAttributes && Array.isArray(template.variantAttributes) && template.variantAttributes.length > 0) {
      return template.variantAttributes;
    }
    // Fallback: filter fields marked as variant
    if (!template?.fields || !Array.isArray(template.fields)) {
      return [];
    }
    return template.fields.filter(field => field.isVariant === true);
  }

  /**
   * Get non-variant fields from a template (product-level attributes)
   * @param template - Category template
   * @returns TemplateField[] - Fields not marked as variant fields
   */
  getProductFields(template: CategoryTemplate): TemplateField[] {
    if (!template?.fields || !Array.isArray(template.fields)) {
      return [];
    }
    return template.fields.filter(field => field.isVariant !== true);
  }
}
