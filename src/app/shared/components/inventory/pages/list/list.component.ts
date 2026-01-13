import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { InventoryItem } from '../../../../../core/models/inventory.model';
import * as InventoryActions from '../../../../../state/inventory/inventory.actions';
import { selectAllInventory } from '../../../../../state/inventory/inventory.selectors';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListComponentInventory implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  Math = Math;
  
  inventory$: Observable<InventoryItem[]> = this.store.select(selectAllInventory);
  filteredInventory$!: Observable<InventoryItem[]>;
  paginatedInventory$!: Observable<InventoryItem[]>;
  
  searchTerm = '';
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 0;

  ngOnInit(): void {
    this.store.dispatch(InventoryActions.loadInventory());
    this.filteredInventory$ = this.inventory$;
    this.updatePagination();
  }

  getAttributesList(attributes: { [key: string]: string } | undefined): { key: string; value: string }[] {
    if (!attributes) return [];
    return Object.entries(attributes).map(([key, value]) => ({ key, value }));
  }

  getAvailableStock(item: InventoryItem): number {
    return item.stock - item.reserved;
  }

  getStockClass(item: InventoryItem): string {
    const available = this.getAvailableStock(item);
    if (available === 0) return 'text-red-600';
    if (available < 10) return 'text-yellow-600';
    return 'text-green-600';
  }

  onSearch(): void {
    if (this.searchTerm.trim()) {
      this.filteredInventory$ = this.inventory$.pipe(
        map(items => 
          items.filter(item => 
            item.sku.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            item.location?.toLowerCase().includes(this.searchTerm.toLowerCase())
          )
        )
      );
    } else {
      this.filteredInventory$ = this.inventory$;
    }
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    this.paginatedInventory$ = this.filteredInventory$.pipe(
      map(items => {
        this.totalItems = items.length;
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        return items.slice(startIndex, endIndex);
      })
    );
  }

  onAdd(): void {
    this.router.navigate(['/dashboard/inventory/add']);
  }

  onEdit(sku: string): void {
    this.router.navigate(['/dashboard/inventory/edit', sku]);
  }

  deleteItem(item: InventoryItem): void {
    if (confirm(`Are you sure you want to delete inventory for ${item.title || item.sku}?`)) {
      this.store.dispatch(InventoryActions.deleteInventoryItem({ sku: item.sku }));
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }
}
