import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { OutOfStockProduct, InventoryPagination } from '../../../../core/models/inventory.model';
import * as InventoryActions from '../../../../state/inventory/inventory.actions';
import * as InventorySelectors from '../../../../state/inventory/inventory.selectors';

@Component({
  selector: 'app-out-of-stock',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './out-of-stock.component.html'
})
export class OutOfStockComponent implements OnInit {
  products$: Observable<OutOfStockProduct[]>;
  pagination$: Observable<InventoryPagination | null>;
  loading$: Observable<boolean>;
  error$: Observable<string | null | undefined>;

  currentPage = 1;
  pageSize = 20;

  constructor(private store: Store) {
    this.products$ = this.store.select(InventorySelectors.selectAdminOutOfStockProducts);
    this.pagination$ = this.store.select(InventorySelectors.selectOutOfStockPagination);
    this.loading$ = this.store.select(InventorySelectors.selectAdminInventoryLoading);
    this.error$ = this.store.select(InventorySelectors.selectAdminInventoryError);
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.store.dispatch(InventoryActions.loadOutOfStockProducts({
      params: {
        page: this.currentPage,
        limit: this.pageSize
      }
    }));
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadProducts();
  }

  refresh(): void {
    this.loadProducts();
  }
}
