import { createFeatureSelector, createSelector } from '@ngrx/store';
import { InventoryState, selectAll, selectEntities } from './inventory.reducer';

export const selectInventoryState = createFeatureSelector<InventoryState>('inventory');

// Basic selectors
export const selectAllInventory = createSelector(
  selectInventoryState,
  selectAll
);

export const selectInventoryEntities = createSelector(
  selectInventoryState,
  selectEntities
);

export const selectInventoryTotal = createSelector(
  selectInventoryState,
  (state) => state ? Object.keys(state.entities).length : 0
);

// Status selectors
export const selectInventorySuccess = createSelector(
  selectInventoryState,
  (state) => state?.success || false
);

export const selectInventoryError = createSelector(
  selectInventoryState,
  (state) => state?.error
);

export const selectCurrentInventoryItem = createSelector(
  selectInventoryState,
  (state) => state?.currentItem
);

// Get inventory by SKU
export const selectInventoryBySKU = (sku: string) =>
  createSelector(selectInventoryEntities, (entities) => entities[sku]);

// Get inventory by Product ID
export const selectInventoryByProductId = (productId: string) =>
  createSelector(selectAllInventory, (items) =>
    items.filter((item) => item.productId === productId)
  );

// Get low stock items (stock < 10)
export const selectLowStockItems = createSelector(
  selectAllInventory,
  (items) => items.filter((item) => item.stock < 10)
);

// Get out of stock items
export const selectOutOfStockItems = createSelector(
  selectAllInventory,
  (items) => items.filter((item) => item.stock === 0)
);

// Get available stock (stock - reserved)
export const selectAvailableStock = (sku: string) =>
  createSelector(selectInventoryBySKU(sku), (item) =>
    item ? item.stock - item.reserved : 0
  );

// Get items by location
export const selectInventoryByLocation = (location: string) =>
  createSelector(selectAllInventory, (items) =>
    items.filter((item) => item.location === location)
  );

// Get total stock count
export const selectTotalStockCount = createSelector(
  selectAllInventory,
  (items) => (items || []).reduce((total, item) => total + item.stock, 0)
);

// Get total reserved count
export const selectTotalReservedCount = createSelector(
  selectAllInventory,
  (items) => (items || []).reduce((total, item) => total + item.reserved, 0)
);

// ============================================
// ADMIN INVENTORY SELECTORS
// ============================================

// Admin Inventory Overview
export const selectAdminInventoryOverview = createSelector(
  selectInventoryState,
  (state) => state?.adminOverview
);

export const selectAdminInventoryStats = createSelector(
  selectAdminInventoryOverview,
  (overview) => overview?.stats
);

export const selectTopLowStockProducts = createSelector(
  selectAdminInventoryOverview,
  (overview) => overview?.topLowStock || []
);

export const selectRecentOutOfStockProducts = createSelector(
  selectAdminInventoryOverview,
  (overview) => overview?.recentOutOfStock || []
);

// Low Stock Products
export const selectAdminLowStockProducts = createSelector(
  selectInventoryState,
  (state) => state?.lowStockProducts || []
);

export const selectLowStockPagination = createSelector(
  selectInventoryState,
  (state) => state?.lowStockPagination
);

// Out of Stock Products
export const selectAdminOutOfStockProducts = createSelector(
  selectInventoryState,
  (state) => state?.outOfStockProducts || []
);

export const selectOutOfStockPagination = createSelector(
  selectInventoryState,
  (state) => state?.outOfStockPagination
);

// Seller Inventory
export const selectSellerInventory = createSelector(
  selectInventoryState,
  (state) => state?.sellerInventory
);

export const selectSellerInventoryInfo = createSelector(
  selectSellerInventory,
  (data) => data?.seller
);

export const selectSellerInventoryStats = createSelector(
  selectSellerInventory,
  (data) => data?.stats
);

export const selectSellerInventoryProducts = createSelector(
  selectSellerInventory,
  (data) => data?.products || []
);

export const selectSellerInventoryPagination = createSelector(
  selectSellerInventory,
  (data) => data?.pagination
);

// Admin Loading & Error
export const selectAdminInventoryLoading = createSelector(
  selectInventoryState,
  (state) => state?.adminLoading || false
);

export const selectAdminInventoryError = createSelector(
  selectInventoryState,
  (state) => state?.adminError
);

// Computed Stats
export const selectTotalLowStockCount = createSelector(
  selectAdminInventoryStats,
  (stats) => stats?.lowStockCount || 0
);

export const selectTotalOutOfStockCount = createSelector(
  selectAdminInventoryStats,
  (stats) => stats?.outOfStockCount || 0
);

export const selectInventoryHealthStatus = createSelector(
  selectAdminInventoryStats,
  (stats) => {
    if (!stats) return 'unknown';
    const criticalThreshold = stats.totalProducts * 0.1; // 10% critical
    if (stats.outOfStockCount > criticalThreshold) return 'critical';
    if (stats.lowStockCount > criticalThreshold) return 'warning';
    return 'healthy';
  }
);
