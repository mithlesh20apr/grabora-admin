// Inventory Item Interface (matches your Mongoose schema)
export interface InventoryItem {
  _id?: string;
  id?: string;
  sku: string;
  productId: string;
  stock: number;
  reserved: number;
  available?: number;
  location?: string;
  meta?: any;
  // Variant/Product info from API
  title?: string;
  productTitle?: string;
  variantId?: string;
  attributes?: { [key: string]: string };
  image?: string;
  price?: number;
  salePrice?: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

// Create Inventory DTO
export interface InventoryCreateDto {
  sku: string;
  productId: string;
  stock?: number;
  reserved?: number;
  location?: string;
  meta?: any;
}

// Update Inventory DTO
export interface InventoryUpdateDto extends Partial<InventoryCreateDto> {
  _id?: string;
  id?: string;
}

// Stock Movement Types
export type StockMovementType = 'in' | 'out' | 'adjustment' | 'reserved' | 'released';

// Stock Movement Interface (for tracking inventory changes)
export interface StockMovement {
  _id?: string;
  id?: string;
  inventoryId: string;
  productId: string;
  sku: string;
  type: StockMovementType;
  quantity: number;
  quantityBefore: number;
  quantityAfter: number;
  reason?: string;
  reference?: string; // Order ID, Purchase Order ID, etc.
  notes?: string;
  createdBy?: string;
  createdAt?: Date | string;
}

// ============================================
// ADMIN INVENTORY INTERFACES
// ============================================

// Admin Inventory Overview Stats
export interface AdminInventoryStats {
  totalProducts: number;
  totalStock: number;
  avgStock: number;
  outOfStockCount: number;
  lowStockCount: number;
}

// Low Stock Product Item
export interface LowStockProduct {
  _id: string;
  title: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  price?: number;
  status?: string;
  sellerId?: {
    _id?: string;
    businessName?: string;
    storeName?: string;
    sellerId?: string;
    email?: string;
  };
  categoryId?: {
    _id?: string;
    name: string;
  };
  updatedAt?: string;
}

// Out of Stock Product Item
export interface OutOfStockProduct {
  _id: string;
  title: string;
  sku: string;
  stock: number;
  price?: number;
  sellerId?: {
    _id?: string;
    businessName?: string;
    storeName?: string;
    email?: string;
  };
  categoryId?: {
    _id?: string;
    name: string;
  };
  updatedAt?: string;
}

// Admin Inventory Overview Response
export interface AdminInventoryOverview {
  stats: AdminInventoryStats;
  topLowStock: LowStockProduct[];
  recentOutOfStock: OutOfStockProduct[];
}

// Seller Inventory Info
export interface SellerInventoryInfo {
  _id: string;
  businessName: string;
  storeName?: string;
  sellerId: string;
  email: string;
}

// Seller Inventory Stats
export interface SellerInventoryStats {
  totalProducts: number;
  totalStock: number;
  outOfStockCount: number;
  lowStockCount: number;
}

// Seller Inventory Response
export interface SellerInventoryResponse {
  seller: SellerInventoryInfo;
  stats: SellerInventoryStats;
  products: LowStockProduct[];
  pagination: InventoryPagination;
}

// Pagination
export interface InventoryPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Low Stock Filter Params
export interface LowStockFilterParams {
  page?: number;
  limit?: number;
  sellerId?: string;
}

// Out of Stock Filter Params
export interface OutOfStockFilterParams {
  page?: number;
  limit?: number;
}

// Seller Inventory Filter Params
export interface SellerInventoryFilterParams {
  lowStock?: boolean;
  page?: number;
  limit?: number;
}
