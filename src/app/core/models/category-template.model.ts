/**
 * Category Template Model
 * Matches backend CategoryTemplate schema
 */

// Field type for template attributes (matches backend enum)
export type TemplateFieldType = 'text' | 'number' | 'select' | 'multiselect' | 'boolean' | 'color' | 'size' | 'textarea';

// Individual attribute definition (matches attributeDefinitionSchema)
export interface TemplateField {
  _id?: string;
  name: string;           // Field key (e.g., "ram", "screenSize") - mapped from 'key'
  label: string;          // Display label (e.g., "RAM", "Screen Size") - mapped from 'name'
  type: TemplateFieldType;
  options?: string[];     // For select/multiselect: ["4GB", "6GB", "8GB"]
  unit?: string;          // e.g., "GB", "inch", "mAh"
  required?: boolean;
  isFilterable?: boolean; // Show in search filters
  isVariant?: boolean;    // Use for variants (color, size)
  placeholder?: string;
  helpText?: string;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  min?: number;           // Flattened from validation for convenience
  max?: number;
  step?: number;
  priority?: number;      // Display order
  specGroup?: string;     // Which specification group this belongs to
  defaultValue?: any;
}

// Inheritance info for templates from parent categories
export interface TemplateInheritedFrom {
  categoryId: string;
  categoryName: string;
}

export interface TemplateInheritanceChainItem {
  id: string;
  name: string;
}

// Specification field inside a group
export interface SpecificationField {
  key: string;
  label: string;
  type: string;
  unit?: string;
  required?: boolean;
  options?: string[];
  helpText?: string;
  _id?: string;
}

// Specification group for detailed product specs
export interface SpecificationGroup {
  name: string;
  key: string;
  priority: number;
  specs: SpecificationField[];
  _id?: string;
}

// Warranty option item
export interface WarrantyOptionItem {
  label: string;
  period: string;
  _id?: string;
}

// Main Category Template Interface
export interface CategoryTemplate {
  _id?: string;
  id?: string;
  categoryId: string;
  categoryName?: string;
  status?: 'active' | 'inactive';
  requiresBrand?: boolean;  // Whether brand is required for this category
  requiresSKU?: boolean;    // Whether SKU is required for this category
  fields: TemplateField[];  // Mapped from 'attributes'
  createdAt?: Date | string;
  updatedAt?: Date | string;
  
  // Additional template data
  variantAttributeKeys?: string[];            // Array of attribute keys that are variants (e.g., ["color", "storage"])
  variantAttributes?: TemplateField[];        // Resolved variant fields from attributes
  specificationGroups?: SpecificationGroup[]; // Grouped specifications
  suggestedHighlights?: string[];             // Suggested product highlights
  defaultInTheBox?: string[];                 // Default items in the box (array of strings)
  warrantyOptions?: WarrantyOptionItem[];     // Warranty options (array)
  seoTitleFormat?: string;                    // SEO title format template
  
  // Inheritance fields
  inherited?: boolean;                           // true if template comes from parent
  inheritedFrom?: TemplateInheritedFrom | null;  // null if not inherited
  inheritanceChain?: TemplateInheritanceChainItem[];  // Shows traversal path
}

// Response wrapper for API
export interface CategoryTemplateResponse {
  success: boolean;
  data: CategoryTemplate;
  message?: string;
}

// Validation result for product attributes
export interface AttributeValidationResult {
  valid: boolean;
  errors: AttributeValidationError[];
  warnings: AttributeValidationWarning[];
}

export interface AttributeValidationError {
  field: string;
  message: string;
}

export interface AttributeValidationWarning {
  field: string;
  message: string;
}
