import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { LowStockProduct, InventoryPagination, SellerInventoryInfo, SellerInventoryStats } from '../../../../core/models/inventory.model';
import * as InventoryActions from '../../../../state/inventory/inventory.actions';
import * as InventorySelectors from '../../../../state/inventory/inventory.selectors';

@Component({
  selector: 'app-seller-inventory',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './seller-inventory.component.html'
})
export class SellerInventoryComponent implements OnInit {
  sellerInfo$: Observable<SellerInventoryInfo | undefined>;
  sellerStats$: Observable<SellerInventoryStats | undefined>;
  products$: Observable<LowStockProduct[]>;
  pagination$: Observable<InventoryPagination | undefined>;
  loading$: Observable<boolean>;
  error$: Observable<string | null | undefined>;

  sellerId = '';
  currentPage = 1;
  pageSize = 20;
  showLowStockOnly = false;

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {
    this.sellerInfo$ = this.store.select(InventorySelectors.selectSellerInventoryInfo);
    this.sellerStats$ = this.store.select(InventorySelectors.selectSellerInventoryStats);
    this.products$ = this.store.select(InventorySelectors.selectSellerInventoryProducts);
    this.pagination$ = this.store.select(InventorySelectors.selectSellerInventoryPagination);
    this.loading$ = this.store.select(InventorySelectors.selectAdminInventoryLoading);
    this.error$ = this.store.select(InventorySelectors.selectAdminInventoryError);
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['sellerId']) {
        this.sellerId = params['sellerId'];
        this.loadProducts();
      }
    });
  }

  loadProducts(): void {
    if (!this.sellerId) return;
    
    this.store.dispatch(InventoryActions.loadSellerInventory({
      sellerId: this.sellerId,
      params: {
        page: this.currentPage,
        limit: this.pageSize,
        lowStock: this.showLowStockOnly || undefined
      }
    }));
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadProducts();
  }

  toggleLowStock(): void {
    this.showLowStockOnly = !this.showLowStockOnly;
    this.currentPage = 1;
    this.loadProducts();
  }

  refresh(): void {
    this.loadProducts();
  }
}
