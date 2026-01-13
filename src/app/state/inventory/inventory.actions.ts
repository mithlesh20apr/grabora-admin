import { createAction, props } from '@ngrx/store';
import { 
  InventoryItem, 
  AdminInventoryOverview, 
  LowStockProduct, 
  OutOfStockProduct,
  SellerInventoryResponse,
  InventoryPagination,
  LowStockFilterParams,
  OutOfStockFilterParams,
  SellerInventoryFilterParams
} from '../../core/models/inventory.model';

// Load all inventory items
export const loadInventory = createAction('[Inventory] Load Inventory');
export const loadInventorySuccess = createAction(
  '[Inventory] Load Inventory Success',
  props<{ inventory: InventoryItem[] }>()
);
export const loadInventoryFailure = createAction(
  '[Inventory] Load Inventory Failure',
  props<{ error: any }>()
);

// Load inventory by Product ID
export const loadInventoryByProductId = createAction(
  '[Inventory] Load Inventory By Product Id',
  props<{ productId: string }>()
);
export const loadInventoryByProductIdSuccess = createAction(
  '[Inventory] Load Inventory By Product Id Success',
  props<{ inventory: InventoryItem[] }>()
);
export const loadInventoryByProductIdFailure = createAction(
  '[Inventory] Load Inventory By Product Id Failure',
  props<{ error: any }>()
);

// Load inventory by SKU
export const loadInventoryBySKU = createAction(
  '[Inventory] Load Inventory By SKU',
  props<{ sku: string }>()
);
export const loadInventoryBySKUSuccess = createAction(
  '[Inventory] Load Inventory By SKU Success',
  props<{ item: InventoryItem }>()
);
export const loadInventoryBySKUFailure = createAction(
  '[Inventory] Load Inventory By SKU Failure',
  props<{ error: any }>()
);

// Create inventory item
export const createInventoryItem = createAction(
  '[Inventory] Create Inventory Item',
  props<{ item: any }>()
);
export const createInventoryItemSuccess = createAction(
  '[Inventory] Create Inventory Item Success',
  props<{ item: InventoryItem }>()
);
export const createInventoryItemFailure = createAction(
  '[Inventory] Create Inventory Item Failure',
  props<{ error: any }>()
);

// Update inventory item
export const updateInventoryItem = createAction(
  '[Inventory] Update Inventory Item',
  props<{ sku: string; item: any }>()
);
export const updateInventoryItemSuccess = createAction(
  '[Inventory] Update Inventory Item Success',
  props<{ item: InventoryItem }>()
);
export const updateInventoryItemFailure = createAction(
  '[Inventory] Update Inventory Item Failure',
  props<{ error: any }>()
);

// Delete inventory item
export const deleteInventoryItem = createAction(
  '[Inventory] Delete Inventory Item',
  props<{ sku: string }>()
);
export const deleteInventoryItemSuccess = createAction(
  '[Inventory] Delete Inventory Item Success',
  props<{ sku: string }>()
);
export const deleteInventoryItemFailure = createAction(
  '[Inventory] Delete Inventory Item Failure',
  props<{ error: any }>()
);

// ============================================
// ADMIN INVENTORY ACTIONS
// ============================================

// Load Admin Inventory Overview
export const loadAdminInventoryOverview = createAction(
  '[Admin Inventory] Load Overview'
);
export const loadAdminInventoryOverviewSuccess = createAction(
  '[Admin Inventory] Load Overview Success',
  props<{ overview: AdminInventoryOverview }>()
);
export const loadAdminInventoryOverviewFailure = createAction(
  '[Admin Inventory] Load Overview Failure',
  props<{ error: any }>()
);

// Load Low Stock Products
export const loadLowStockProducts = createAction(
  '[Admin Inventory] Load Low Stock Products',
  props<{ params?: LowStockFilterParams }>()
);
export const loadLowStockProductsSuccess = createAction(
  '[Admin Inventory] Load Low Stock Products Success',
  props<{ products: LowStockProduct[]; pagination: InventoryPagination }>()
);
export const loadLowStockProductsFailure = createAction(
  '[Admin Inventory] Load Low Stock Products Failure',
  props<{ error: any }>()
);

// Load Out of Stock Products
export const loadOutOfStockProducts = createAction(
  '[Admin Inventory] Load Out Of Stock Products',
  props<{ params?: OutOfStockFilterParams }>()
);
export const loadOutOfStockProductsSuccess = createAction(
  '[Admin Inventory] Load Out Of Stock Products Success',
  props<{ products: OutOfStockProduct[]; pagination: InventoryPagination }>()
);
export const loadOutOfStockProductsFailure = createAction(
  '[Admin Inventory] Load Out Of Stock Products Failure',
  props<{ error: any }>()
);

// Load Seller Inventory
export const loadSellerInventory = createAction(
  '[Admin Inventory] Load Seller Inventory',
  props<{ sellerId: string; params?: SellerInventoryFilterParams }>()
);
export const loadSellerInventorySuccess = createAction(
  '[Admin Inventory] Load Seller Inventory Success',
  props<{ data: SellerInventoryResponse }>()
);
export const loadSellerInventoryFailure = createAction(
  '[Admin Inventory] Load Seller Inventory Failure',
  props<{ error: any }>()
);

// Clear Admin Inventory State
export const clearAdminInventoryState = createAction(
  '[Admin Inventory] Clear State'
);

// Clear Admin Inventory Error
export const clearAdminInventoryError = createAction(
  '[Admin Inventory] Clear Error'
);
