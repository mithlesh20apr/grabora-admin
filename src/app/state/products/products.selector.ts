import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProductsState, adapter } from './products.reducer';

// Feature selector
export const selectProductsState = createFeatureSelector<ProductsState>('products');

// Entity adapter selectors
const { selectIds, selectEntities, selectAll, selectTotal } = adapter.getSelectors();

// Select all products
export const selectAllProducts = createSelector(selectProductsState, selectAll);

// Select product entities
export const selectProductEntities = createSelector(selectProductsState, selectEntities);

// Select product IDs
export const selectProductIds = createSelector(selectProductsState, selectIds);

// Select total products count
export const selectProductsTotal = createSelector(selectProductsState, selectTotal);

// Select success state
export const selectProductsSuccess = createSelector(
  selectProductsState,
  (state: ProductsState) => state.success
);

// Select error state
export const selectProductsError = createSelector(
  selectProductsState,
  (state: ProductsState) => state.error
);

// Select current product
export const selectCurrentProduct = createSelector(
  selectProductsState,
  (state: ProductsState) => state.currentProduct
);

// Select product reviews
export const selectProductReviews = createSelector(
  selectProductsState,
  (state: ProductsState) => state.reviews
);

// Select product by ID
export const selectProductById = (id: string) =>
  createSelector(selectProductEntities, (entities) => entities[id] || null);

// Select product by slug (from current product)
export const selectProductBySlug = createSelector(
  selectCurrentProduct,
  (product) => product
);

// Select products by category
export const selectProductsByCategory = (categoryId: string) =>
  createSelector(selectAllProducts, (products) =>
    products.filter(product => product.categoryId === categoryId)
  );

// Select products by brand
export const selectProductsByBrand = (brand: string) =>
  createSelector(selectAllProducts, (products) =>
    products.filter(product => product.brand === brand)
  );

// Select products by status
export const selectProductsByStatus = (status: string) =>
  createSelector(selectAllProducts, (products) =>
    products.filter(product => product.status === status)
  );

// Select active products
export const selectActiveProducts = createSelector(selectAllProducts, (products) =>
  products.filter(product => product.status === 'active')
);

// Select draft products
export const selectDraftProducts = createSelector(selectAllProducts, (products) =>
  products.filter(product => product.status === 'draft')
);

// Select archived products
export const selectArchivedProducts = createSelector(selectAllProducts, (products) =>
  products.filter(product => product.status === 'archived')
);

// Select products with sale price
export const selectProductsOnSale = createSelector(selectAllProducts, (products) =>
  products.filter(product => product.salePrice && product.salePrice < product.price)
);

// Select top rated products
export const selectTopRatedProducts = (limit: number = 10) =>
  createSelector(selectAllProducts, (products) =>
    [...products]
      .sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0))
      .slice(0, limit)
  );

// Select products by tags
export const selectProductsByTag = (tag: string) =>
  createSelector(selectAllProducts, (products) =>
    products.filter(product => product.tags?.includes(tag))
  );
