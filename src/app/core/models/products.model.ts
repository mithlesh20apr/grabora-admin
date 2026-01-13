// Product Status Type
export type ProductStatus = 'draft' | 'active' | 'archived' | 'out_of_stock';

// Product Dimensions Interface
export interface ProductDimensions {
  length?: number;
  width?: number;
  height?: number;
}

// Variant Interface
export interface ProductVariant {
  _id?: string;
  id?: string;
  sku: string;
  title?: string; // Variant title/name
  attributes?: { [key: string]: string };
  images?: string[]; // Variant-specific images
  price: number;
  salePrice?: number; // Variant sale price
  mrp?: number; // Variant MRP
  additionalPrice?: number;
  stock?: number;
  active?: boolean;
}

// Main Product Interface
export interface Product {
  _id?: string;
  id?: string;
  title: string;
  slug: string;
  sku?: string; // SKU for simple products (without variants)
  shortDescription?: string;
  description?: string;
  brand?: string;
  categoryId?: string;
  tags?: string[];
  price: number;
  salePrice?: number;
  mrp?: number; // Maximum Retail Price (for showing discounts)
  costPrice?: number; // Cost price for profit calculation
  stock?: number; // Stock for simple products (without variants)
  lowStockThreshold?: number; // Alert when stock is below this (default: 5)
  images?: string[];
  variants?: ProductVariant[];
  ratingAvg?: number;
  ratingCount?: number;
  attributes?: { [key: string]: string };
  flashSale?: boolean;
  discount?: number;
  isFeatured?: boolean;
  totalOrders?: number;
  weight?: number; // Weight in kg for shipping
  dimensions?: ProductDimensions;
  status?: ProductStatus;
  meta?: any;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

// Create Product DTO (for POST requests)
export interface ProductCreateDto {
  title: string;
  slug: string;
  sku?: string;
  shortDescription?: string;
  description?: string;
  brand?: string;
  categoryId?: string;
  tags?: string[];
  price: number;
  salePrice?: number;
  mrp?: number;
  costPrice?: number;
  stock?: number;
  lowStockThreshold?: number;
  images?: string[];
  variants?: Omit<ProductVariant, '_id' | 'id'>[];
  attributes?: { [key: string]: string };
  flashSale?: boolean;
  discount?: number;
  isFeatured?: boolean;
  weight?: number;
  dimensions?: ProductDimensions;
  status?: ProductStatus;
  meta?: any;
}

// Update Product DTO (for PUT/PATCH requests)
export interface ProductUpdateDto extends Partial<ProductCreateDto> {
  _id?: string;
  id?: string;
}
