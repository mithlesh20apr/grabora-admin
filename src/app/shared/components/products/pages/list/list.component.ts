import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Product } from '../../../../../core/models/products.model';
import { Category } from '../../../../../core/models/categories.model';
import { selectAllProducts } from '../../../../../state/products/products.selector';
import { selectAllCategories } from '../../../../../state/category/categories.selectors';
import { loadProducts, deleteProduct } from '../../../../../state/products/products.actions';
import { loadCategories } from '../../../../../state/category/categories.actions';
import { ProductFeatureService } from '../../../../../core/services/product-feature.service';
import { ToastService } from '../../../../services/toast.service';

@Component({
  selector: 'app-list-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css']
})
export class ListComponentProducts implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private productFeatureService = inject(ProductFeatureService);
  private toastService = inject(ToastService);

  Math = Math;
  
  products$: Observable<Product[]> = this.store.select(selectAllProducts);
  categories$: Observable<Category[]> = this.store.select(selectAllCategories);
  filteredProducts$!: Observable<Product[]>;
  paginatedProducts$!: Observable<Product[]>;
  
  searchTerm = '';
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 0;
  
  // Track optimistic updates
  productUpdates = new Map<string, { flashSale?: boolean; isFeatured?: boolean }>();

  ngOnInit(): void {
    this.store.dispatch(loadProducts());
    this.store.dispatch(loadCategories());
    this.filteredProducts$ = this.products$;
    this.updatePagination();
  }

  onSearch(): void {
    if (this.searchTerm.trim()) {
      this.filteredProducts$ = this.products$.pipe(
        map(products => 
          products.filter(product => 
            product.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            product.slug?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            product.brand?.toLowerCase().includes(this.searchTerm.toLowerCase())
          )
        )
      );
    } else {
      this.filteredProducts$ = this.products$;
    }
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    this.paginatedProducts$ = this.filteredProducts$.pipe(
      map(products => {
        this.totalItems = products.length;
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        return products.slice(startIndex, endIndex);
      })
    );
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

  onEdit(productId: string): void {
    this.router.navigate(['/dashboard/products/edit', productId]);
  }

  onDelete(productId: string): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.store.dispatch(deleteProduct({ id: productId }));
    }
  }

  getCategoryName(categoryId: string | undefined, categories: Category[]): string {
    if (!categoryId) return '-';
    const category = categories.find(c => (c._id || c.id) === categoryId);
    return category?.name || '-';
  }

  getStatusClass(status: string | undefined): string {
    switch(status) {
      case 'active':
        return 'bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-500';
      case 'draft':
        return 'bg-yellow-50 dark:bg-yellow-500/15 text-yellow-700 dark:text-yellow-500';
      case 'archived':
        return 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-500';
      case 'out_of_stock':
        return 'bg-orange-50 dark:bg-orange-500/15 text-orange-700 dark:text-orange-500';
      default:
        return 'bg-gray-50 dark:bg-gray-500/15 text-gray-700 dark:text-gray-500';
    }
  }

  getDisplayPrice(product: Product): string {
    if (product.salePrice && product.salePrice < product.price) {
      return `$${product.salePrice.toFixed(2)}`;
    }
    return `$${product.price.toFixed(2)}`;
  }

  hasDiscount(product: Product): boolean {
    return !!(product.salePrice && product.salePrice < product.price);
  }

  getProductState(product: Product): Product {
    const productId = product._id || product.id || '';
    const updates = this.productUpdates.get(productId);
    
    if (updates) {
      // Check if real data now matches our optimistic update
      let shouldClear = true;
      
      if (updates.flashSale !== undefined && product.flashSale !== updates.flashSale) {
        shouldClear = false;
      }
      if (updates.isFeatured !== undefined && product.isFeatured !== updates.isFeatured) {
        shouldClear = false;
      }
      
      // If real data matches, clear the optimistic update
      if (shouldClear) {
        this.productUpdates.delete(productId);
        return product;
      }
      
      // Otherwise, keep showing optimistic update
      return { ...product, ...updates };
    }
    
    // No optimistic updates, return original product
    return product;
  }

  toggleFlashSale(productId: string, newStatus: boolean): void {
    if (!productId) return;
    
    // Optimistic update
    this.productUpdates.set(productId, { 
      ...this.productUpdates.get(productId), 
      flashSale: newStatus 
    });
    
    this.productFeatureService.toggleFlashSale(productId, newStatus).subscribe({
      next: (response) => {
        this.toastService.success(
          newStatus ? 'Flash sale enabled successfully' : 'Flash sale disabled successfully'
        );
        this.store.dispatch(loadProducts());
      },
      error: () => {
        this.toastService.error('Failed to update flash sale status');
        // Revert optimistic update on error
        this.productUpdates.delete(productId);
      }
    });
  }

  toggleHomeBoost(productId: string, newStatus: boolean): void {
    if (!productId) return;
    
    // Optimistic update
    this.productUpdates.set(productId, { 
      ...this.productUpdates.get(productId), 
      isFeatured: newStatus 
    });
    
    this.productFeatureService.toggleHomeBoost(productId, newStatus).subscribe({
      next: (response) => {
        this.toastService.success(
          newStatus ? 'Product featured on homepage' : 'Product removed from homepage'
        );
        this.store.dispatch(loadProducts());
      },
      error: () => {
        this.toastService.error('Failed to update homepage featured status');
        // Revert optimistic update on error
        this.productUpdates.delete(productId);
      }
    });
  }
}
