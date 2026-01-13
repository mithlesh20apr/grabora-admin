import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Product } from '../../core/models/products.model';
import * as ProductsActions from './products.actions';

export interface ProductsState extends EntityState<Product> {
  selectedProductId: string | null;
  currentProduct: Product | null;
  reviews: any[];
  success: boolean;
  error: any;
}

export const adapter: EntityAdapter<Product> = createEntityAdapter<Product>({
  selectId: (product: Product) => product._id || product.id || ''
});

export const initialState: ProductsState = adapter.getInitialState({
  selectedProductId: null,
  currentProduct: null,
  reviews: [],
  success: false,
  error: null
});

export const productsReducer = createReducer(
  initialState,

  // Load products
  on(ProductsActions.loadProducts, (state) => ({
    ...state,
    success: false,
    error: null
  })),
  on(ProductsActions.loadProductsSuccess, (state, { products }) =>
    adapter.setAll(products, {
      ...state,
      success: true,
      error: null
    })
  ),
  on(ProductsActions.loadProductsFailure, (state, { error }) => ({
    ...state,
    success: false,
    error
  })),

  // Load product by ID
  on(ProductsActions.loadProductById, (state, { id }) => ({
    ...state,
    selectedProductId: id,
    success: false,
    error: null
  })),
  on(ProductsActions.loadProductByIdSuccess, (state, { product }) =>
    adapter.upsertOne(product, {
      ...state,
      currentProduct: product,
      success: true,
      error: null
    })
  ),
  on(ProductsActions.loadProductByIdFailure, (state, { error }) => ({
    ...state,
    success: false,
    error
  })),

  // Create product
  on(ProductsActions.createProduct, (state) => ({
    ...state,
    success: false,
    error: null
  })),
  on(ProductsActions.createProductSuccess, (state, { product }) =>
    adapter.addOne(product, {
      ...state,
      success: true,
      error: null
    })
  ),
  on(ProductsActions.createProductFailure, (state, { error }) => ({
    ...state,
    success: false,
    error
  })),

  // Update product
  on(ProductsActions.updateProduct, (state) => ({
    ...state,
    success: false,
    error: null
  })),
  on(ProductsActions.updateProductSuccess, (state, { product }) =>
    adapter.upsertOne(product, {
      ...state,
      success: true,
      error: null
    })
  ),
  on(ProductsActions.updateProductFailure, (state, { error }) => ({
    ...state,
    success: false,
    error
  })),

  // Delete product
  on(ProductsActions.deleteProduct, (state) => ({
    ...state,
    success: false,
    error: null
  })),
  on(ProductsActions.deleteProductSuccess, (state, { id }) =>
    adapter.removeOne(id, {
      ...state,
      success: true,
      error: null
    })
  ),
  on(ProductsActions.deleteProductFailure, (state, { error }) => ({
    ...state,
    success: false,
    error
  }))
);
