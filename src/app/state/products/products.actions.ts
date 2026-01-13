import { createAction, props } from '@ngrx/store';
import { Product } from '../../core/models/products.model';

// Load all products
export const loadProducts = createAction('[Products] Load Products');
export const loadProductsSuccess = createAction(
  '[Products] Load Products Success',
  props<{ products: Product[] }>()
);
export const loadProductsFailure = createAction(
  '[Products] Load Products Failure',
  props<{ error: any }>()
);

// Load product by ID
export const loadProductById = createAction(
  '[Products] Load Product By Id',
  props<{ id: string }>()
);
export const loadProductByIdSuccess = createAction(
  '[Products] Load Product By Id Success',
  props<{ product: Product }>()
);
export const loadProductByIdFailure = createAction(
  '[Products] Load Product By Id Failure',
  props<{ error: any }>()
);

// Create product
export const createProduct = createAction(
  '[Products] Create Product',
  props<{ product: FormData }>()
);
export const createProductSuccess = createAction(
  '[Products] Create Product Success',
  props<{ product: Product }>()
);
export const createProductFailure = createAction(
  '[Products] Create Product Failure',
  props<{ error: any }>()
);

// Update product
export const updateProduct = createAction(
  '[Products] Update Product',
  props<{ product: any }>()
);
export const updateProductSuccess = createAction(
  '[Products] Update Product Success',
  props<{ product: Product }>()
);
export const updateProductFailure = createAction(
  '[Products] Update Product Failure',
  props<{ error: any }>()
);

// Delete product
export const deleteProduct = createAction(
  '[Products] Delete Product',
  props<{ id: string }>()
);
export const deleteProductSuccess = createAction(
  '[Products] Delete Product Success',
  props<{ id: string }>()
);
export const deleteProductFailure = createAction(
  '[Products] Delete Product Failure',
  props<{ error: any }>()
);
