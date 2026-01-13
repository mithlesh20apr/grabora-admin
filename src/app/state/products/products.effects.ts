import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ProductsService } from '../../core/services/products.service';
import * as ProductsActions from './products.actions';
import { of } from 'rxjs';
import { mergeMap, map, catchError, switchMap, tap } from 'rxjs/operators';
import { Product } from '../../core/models/products.model';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Injectable()
export class ProductsEffects {
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private actions$ = inject(Actions);
  private productsService = inject(ProductsService);

  // Load all products
  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProducts),
      switchMap(() =>
        this.productsService.getAllProducts().pipe(
          map((products: Product[]) => 
            ProductsActions.loadProductsSuccess({ products })
          ),
          catchError(error => {
            this.toastr.error('Failed to load products');
            return of(ProductsActions.loadProductsFailure({ error }));
          })
        )
      )
    )
  );

  // Load product by ID
  loadProductById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProductById),
      switchMap(({ id }) =>
        this.productsService.getProductById(id).pipe(
          map((product: Product) => 
            ProductsActions.loadProductByIdSuccess({ product })
          ),
          catchError(error => {
            this.toastr.error('Failed to load product');
            return of(ProductsActions.loadProductByIdFailure({ error }));
          })
        )
      )
    )
  );

  // Create product
  createProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.createProduct),
      mergeMap(({ product }) =>
        this.productsService.createProduct(product).pipe(
          map((newProduct: Product) => {
            this.toastr.success('Product created successfully!');
            this.router.navigate(['/dashboard/products']);
            return ProductsActions.createProductSuccess({ product: newProduct });
          }),
          catchError(error => {
            this.toastr.error('Failed to create product');
            return of(ProductsActions.createProductFailure({ error }));
          })
        )
      )
    )
  );

  // Update product
  updateProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.updateProduct),
      mergeMap(({ product }) =>
        this.productsService.updateProduct(product._id || product.id || '', product).pipe(
          map((updatedProduct: Product) => {
            this.toastr.success('Product updated successfully!');
            this.router.navigate(['/dashboard/products']);
            return ProductsActions.updateProductSuccess({ product: updatedProduct });
          }),
          catchError(error => {
            this.toastr.error('Failed to update product');
            return of(ProductsActions.updateProductFailure({ error }));
          })
        )
      )
    )
  );

  // Delete product
  deleteProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.deleteProduct),
      mergeMap(({ id }) =>
        this.productsService.deleteProduct(id).pipe(
          map(() => {
            this.toastr.success('Product deleted successfully!');
            return ProductsActions.deleteProductSuccess({ id });
          }),
          catchError(error => {
            this.toastr.error('Failed to delete product');
            return of(ProductsActions.deleteProductFailure({ error }));
          })
        )
      )
    )
  );
}
