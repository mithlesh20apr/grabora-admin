import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { catchError, map, mergeMap, of, switchMap } from 'rxjs';
import { InventoryService } from '../../core/services/inventory.service';
import { AdminInventoryService } from '../../core/services/admin-inventory.service';
import * as InventoryActions from './inventory.actions';
import { InventoryItem } from '../../core/models/inventory.model';

@Injectable()
export class InventoryEffects {
  private actions$ = inject(Actions);
  private inventoryService = inject(InventoryService);
  private adminInventoryService = inject(AdminInventoryService);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  // Load all inventory
  loadInventory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.loadInventory),
      switchMap(() =>
        this.inventoryService.getAllInventoryItems().pipe(
          map((inventory: InventoryItem[]) =>
            InventoryActions.loadInventorySuccess({ inventory })
          ),
          catchError((error) => {
            this.toastr.error('Failed to load inventory');
            return of(InventoryActions.loadInventoryFailure({ error }));
          })
        )
      )
    )
  );

  // Load inventory by Product ID
  loadInventoryByProductId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.loadInventoryByProductId),
      switchMap(({ productId }) =>
        this.inventoryService.getInventoryByProductId(productId).pipe(
          map((inventory: InventoryItem[]) =>
            InventoryActions.loadInventoryByProductIdSuccess({ inventory })
          ),
          catchError((error) => {
            this.toastr.error('Failed to load inventory');
            return of(InventoryActions.loadInventoryByProductIdFailure({ error }));
          })
        )
      )
    )
  );

  // Load inventory by SKU
  loadInventoryBySKU$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.loadInventoryBySKU),
      switchMap(({ sku }) =>
        this.inventoryService.getInventoryBySKU(sku).pipe(
          map((item: InventoryItem) =>
            InventoryActions.loadInventoryBySKUSuccess({ item })
          ),
          catchError((error) => {
            this.toastr.error('Failed to load inventory item');
            return of(InventoryActions.loadInventoryBySKUFailure({ error }));
          })
        )
      )
    )
  );

  // Create inventory item
  createInventoryItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.createInventoryItem),
      mergeMap(({ item }) =>
        this.inventoryService.createInventoryItem(item).pipe(
          map((newItem: InventoryItem) => {
            this.toastr.success('Inventory item created successfully!');
            this.router.navigate(['/dashboard/inventory']);
            return InventoryActions.createInventoryItemSuccess({ item: newItem });
          }),
          catchError((error) => {
            this.toastr.error('Failed to create inventory item');
            return of(InventoryActions.createInventoryItemFailure({ error }));
          })
        )
      )
    )
  );

  // Update inventory item
  updateInventoryItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.updateInventoryItem),
      mergeMap(({ sku, item }) =>
        this.inventoryService.updateInventoryItem(sku, item).pipe(
          map((updatedItem: InventoryItem) => {
            this.toastr.success('Inventory item updated successfully!');
            this.router.navigate(['/dashboard/inventory']);
            return InventoryActions.updateInventoryItemSuccess({ item: updatedItem });
          }),
          catchError((error) => {
            this.toastr.error('Failed to update inventory item');
            return of(InventoryActions.updateInventoryItemFailure({ error }));
          })
        )
      )
    )
  );

  // Delete inventory item
  deleteInventoryItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.deleteInventoryItem),
      mergeMap(({ sku }) =>
        this.inventoryService.deleteInventoryItem(sku).pipe(
          map(() => {
            this.toastr.success('Inventory item deleted successfully!');
            return InventoryActions.deleteInventoryItemSuccess({ sku });
          }),
          catchError((error) => {
            this.toastr.error('Failed to delete inventory item');
            return of(InventoryActions.deleteInventoryItemFailure({ error }));
          })
        )
      )
    )
  );

  // ============================================
  // ADMIN INVENTORY EFFECTS
  // ============================================

  // Load Admin Inventory Overview
  loadAdminInventoryOverview$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.loadAdminInventoryOverview),
      switchMap(() =>
        this.adminInventoryService.getInventoryOverview().pipe(
          map((overview) =>
            InventoryActions.loadAdminInventoryOverviewSuccess({ overview })
          ),
          catchError((error) => {
            this.toastr.error('Failed to load inventory overview');
            return of(InventoryActions.loadAdminInventoryOverviewFailure({ error: error?.error?.message || 'Failed to load overview' }));
          })
        )
      )
    )
  );

  // Load Low Stock Products
  loadLowStockProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.loadLowStockProducts),
      switchMap(({ params }) =>
        this.adminInventoryService.getLowStockProducts(params).pipe(
          map((response) =>
            InventoryActions.loadLowStockProductsSuccess({ 
              products: response.products, 
              pagination: response.pagination 
            })
          ),
          catchError((error) => {
            this.toastr.error('Failed to load low stock products');
            return of(InventoryActions.loadLowStockProductsFailure({ error: error?.error?.message || 'Failed to load low stock products' }));
          })
        )
      )
    )
  );

  // Load Out of Stock Products
  loadOutOfStockProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.loadOutOfStockProducts),
      switchMap(({ params }) =>
        this.adminInventoryService.getOutOfStockProducts(params).pipe(
          map((response) =>
            InventoryActions.loadOutOfStockProductsSuccess({ 
              products: response.products, 
              pagination: response.pagination 
            })
          ),
          catchError((error) => {
            this.toastr.error('Failed to load out of stock products');
            return of(InventoryActions.loadOutOfStockProductsFailure({ error: error?.error?.message || 'Failed to load out of stock products' }));
          })
        )
      )
    )
  );

  // Load Seller Inventory
  loadSellerInventory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InventoryActions.loadSellerInventory),
      switchMap(({ sellerId, params }) =>
        this.adminInventoryService.getSellerInventory(sellerId, params).pipe(
          map((data) =>
            InventoryActions.loadSellerInventorySuccess({ data })
          ),
          catchError((error) => {
            this.toastr.error('Failed to load seller inventory');
            return of(InventoryActions.loadSellerInventoryFailure({ error: error?.error?.message || 'Failed to load seller inventory' }));
          })
        )
      )
    )
  );
}
