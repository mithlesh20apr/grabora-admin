import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { 
  InventoryItem, 
  AdminInventoryOverview, 
  LowStockProduct, 
  OutOfStockProduct,
  SellerInventoryResponse,
  InventoryPagination,
  AdminInventoryStats
} from '../../core/models/inventory.model';
import * as InventoryActions from './inventory.actions';

export interface InventoryState extends EntityState<InventoryItem> {
  selectedInventoryId: string | null;
  currentItem: InventoryItem | null;
  success: boolean;
  error: any;
  // Admin Inventory State
  adminOverview: AdminInventoryOverview | null;
  lowStockProducts: LowStockProduct[];
  outOfStockProducts: OutOfStockProduct[];
  sellerInventory: SellerInventoryResponse | null;
  lowStockPagination: InventoryPagination | null;
  outOfStockPagination: InventoryPagination | null;
  adminLoading: boolean;
  adminError: any;
}

export const adapter: EntityAdapter<InventoryItem> = createEntityAdapter<InventoryItem>({
  selectId: (item: InventoryItem) => item.sku,
});

export const initialState: InventoryState = adapter.getInitialState({
  selectedInventoryId: null,
  currentItem: null,
  success: false,
  error: null,
  // Admin Inventory Initial State
  adminOverview: null,
  lowStockProducts: [],
  outOfStockProducts: [],
  sellerInventory: null,
  lowStockPagination: null,
  outOfStockPagination: null,
  adminLoading: false,
  adminError: null,
});

export const inventoryReducer = createReducer(
  initialState,

  // Load all inventory
  on(InventoryActions.loadInventory, (state) => ({
    ...state,
    success: false,
    error: null,
  })),
  on(InventoryActions.loadInventorySuccess, (state, { inventory }) =>
    adapter.setAll(inventory, {
      ...state,
      success: true,
      error: null,
    })
  ),
  on(InventoryActions.loadInventoryFailure, (state, { error }) => ({
    ...state,
    success: false,
    error,
  })),

  // Load inventory by Product ID
  on(InventoryActions.loadInventoryByProductId, (state) => ({
    ...state,
    success: false,
    error: null,
  })),
  on(InventoryActions.loadInventoryByProductIdSuccess, (state, { inventory }) =>
    adapter.setMany(inventory, {
      ...state,
      success: true,
      error: null,
    })
  ),
  on(InventoryActions.loadInventoryByProductIdFailure, (state, { error }) => ({
    ...state,
    success: false,
    error,
  })),

  // Load inventory by SKU
  on(InventoryActions.loadInventoryBySKU, (state) => ({
    ...state,
    success: false,
    error: null,
  })),
  on(InventoryActions.loadInventoryBySKUSuccess, (state, { item }) =>
    adapter.upsertOne(item, {
      ...state,
      currentItem: item,
      success: true,
      error: null,
    })
  ),
  on(InventoryActions.loadInventoryBySKUFailure, (state, { error }) => ({
    ...state,
    success: false,
    error,
  })),

  // Create inventory item
  on(InventoryActions.createInventoryItem, (state) => ({
    ...state,
    success: false,
    error: null,
  })),
  on(InventoryActions.createInventoryItemSuccess, (state, { item }) =>
    adapter.addOne(item, {
      ...state,
      success: true,
      error: null,
    })
  ),
  on(InventoryActions.createInventoryItemFailure, (state, { error }) => ({
    ...state,
    success: false,
    error,
  })),

  // Update inventory item
  on(InventoryActions.updateInventoryItem, (state) => ({
    ...state,
    success: false,
    error: null,
  })),
  on(InventoryActions.updateInventoryItemSuccess, (state, { item }) =>
    adapter.upsertOne(item, {
      ...state,
      success: true,
      error: null,
    })
  ),
  on(InventoryActions.updateInventoryItemFailure, (state, { error }) => ({
    ...state,
    success: false,
    error,
  })),

  // Delete inventory item
  on(InventoryActions.deleteInventoryItem, (state) => ({
    ...state,
    success: false,
    error: null,
  })),
  on(InventoryActions.deleteInventoryItemSuccess, (state, { sku }) =>
    adapter.removeOne(sku, {
      ...state,
      success: true,
      error: null,
    })
  ),
  on(InventoryActions.deleteInventoryItemFailure, (state, { error }) => ({
    ...state,
    success: false,
    error,
  })),

  // ============================================
  // ADMIN INVENTORY REDUCERS
  // ============================================

  // Load Admin Inventory Overview
  on(InventoryActions.loadAdminInventoryOverview, (state) => ({
    ...state,
    adminLoading: true,
    adminError: null,
  })),
  on(InventoryActions.loadAdminInventoryOverviewSuccess, (state, { overview }) => ({
    ...state,
    adminOverview: overview,
    adminLoading: false,
    adminError: null,
  })),
  on(InventoryActions.loadAdminInventoryOverviewFailure, (state, { error }) => ({
    ...state,
    adminLoading: false,
    adminError: error,
  })),

  // Load Low Stock Products
  on(InventoryActions.loadLowStockProducts, (state) => ({
    ...state,
    adminLoading: true,
    adminError: null,
  })),
  on(InventoryActions.loadLowStockProductsSuccess, (state, { products, pagination }) => ({
    ...state,
    lowStockProducts: products,
    lowStockPagination: pagination,
    adminLoading: false,
    adminError: null,
  })),
  on(InventoryActions.loadLowStockProductsFailure, (state, { error }) => ({
    ...state,
    adminLoading: false,
    adminError: error,
  })),

  // Load Out of Stock Products
  on(InventoryActions.loadOutOfStockProducts, (state) => ({
    ...state,
    adminLoading: true,
    adminError: null,
  })),
  on(InventoryActions.loadOutOfStockProductsSuccess, (state, { products, pagination }) => ({
    ...state,
    outOfStockProducts: products,
    outOfStockPagination: pagination,
    adminLoading: false,
    adminError: null,
  })),
  on(InventoryActions.loadOutOfStockProductsFailure, (state, { error }) => ({
    ...state,
    adminLoading: false,
    adminError: error,
  })),

  // Load Seller Inventory
  on(InventoryActions.loadSellerInventory, (state) => ({
    ...state,
    adminLoading: true,
    adminError: null,
  })),
  on(InventoryActions.loadSellerInventorySuccess, (state, { data }) => ({
    ...state,
    sellerInventory: data,
    adminLoading: false,
    adminError: null,
  })),
  on(InventoryActions.loadSellerInventoryFailure, (state, { error }) => ({
    ...state,
    adminLoading: false,
    adminError: error,
  })),

  // Clear Admin Inventory State
  on(InventoryActions.clearAdminInventoryState, (state) => ({
    ...state,
    adminOverview: null,
    lowStockProducts: [],
    outOfStockProducts: [],
    sellerInventory: null,
    lowStockPagination: null,
    outOfStockPagination: null,
    adminLoading: false,
    adminError: null,
  })),

  // Clear Admin Inventory Error
  on(InventoryActions.clearAdminInventoryError, (state) => ({
    ...state,
    adminError: null,
  }))
);

export const { selectAll, selectEntities, selectIds, selectTotal } = adapter.getSelectors();
