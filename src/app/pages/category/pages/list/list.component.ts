import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Category } from '../../../../core/models/categories.model';
import { selectAllCategories } from '../../../../state/category/categories.selectors';
import { loadCategories, deleteCategory } from '../../../../state/category/categories.actions';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './list.component.html',
  styleUrl: './list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  Math = Math;
  
  categories$: Observable<Category[]> = this.store.select(selectAllCategories);
  filteredCategories$!: Observable<Category[]>;
  paginatedCategories$!: Observable<Category[]>;
  
  searchTerm = '';
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 0;

  ngOnInit(): void {
    this.store.dispatch(loadCategories());
    this.filteredCategories$ = this.categories$;
    this.updatePagination();
  }

  onSearch(): void {
    if (this.searchTerm.trim()) {
      this.filteredCategories$ = this.categories$.pipe(
        map(categories => 
          categories.filter(category => 
            category.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            category.slug?.toLowerCase().includes(this.searchTerm.toLowerCase())
          )
        )
      );
    } else {
      this.filteredCategories$ = this.categories$;
    }
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    this.paginatedCategories$ = this.filteredCategories$.pipe(
      map(categories => {
        this.totalItems = categories.length;
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        return categories.slice(startIndex, endIndex);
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

  onEdit(categoryId: string): void {
    this.router.navigate(['/dashboard/categories/edit', categoryId]);
  }

  onDelete(categoryId: string): void {
    if (confirm('Are you sure you want to delete this category?')) {
      this.store.dispatch(deleteCategory({ id: categoryId }));
    }
  }

  getParentName(parentId: string | null | undefined, categories: Category[]): string {
    if (!parentId) return '-';
    const parent = categories.find(c => (c._id || c.id) === parentId);
    return parent?.name || '-';
  }

  getStatusClass(status: string | undefined): string {
    return status === 'active' 
      ? 'bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-500'
      : 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-500';
  }
}
