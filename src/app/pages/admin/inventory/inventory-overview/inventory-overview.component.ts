import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AdminInventoryOverview } from '../../../../core/models/inventory.model';
import * as InventoryActions from '../../../../state/inventory/inventory.actions';
import * as InventorySelectors from '../../../../state/inventory/inventory.selectors';

@Component({
  selector: 'app-inventory-overview',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './inventory-overview.component.html'
})
export class InventoryOverviewComponent implements OnInit {
  overview$: Observable<AdminInventoryOverview | null | undefined>;
  loading$: Observable<boolean>;
  error$: Observable<string | null | undefined>;

  constructor(private store: Store) {
    this.overview$ = this.store.select(InventorySelectors.selectAdminInventoryOverview);
    this.loading$ = this.store.select(InventorySelectors.selectAdminInventoryLoading);
    this.error$ = this.store.select(InventorySelectors.selectAdminInventoryError);
  }

  ngOnInit(): void {
    this.store.dispatch(InventoryActions.loadAdminInventoryOverview());
  }

  refresh(): void {
    this.store.dispatch(InventoryActions.loadAdminInventoryOverview());
  }
}
