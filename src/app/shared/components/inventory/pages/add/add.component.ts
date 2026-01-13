import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, startWith } from 'rxjs/operators';
import { ProductsService } from '../../../../../core/services/products.service';
import { InventoryCreateDto } from '../../../../../core/models/inventory.model';
import { Product } from '../../../../../core/models/products.model';
import * as InventoryActions from '../../../../../state/inventory/inventory.actions';
import * as ProductsActions from '../../../../../state/products/products.actions';
import { selectAllProducts } from '../../../../../state/products/products.selector';

@Component({
  selector: 'app-add-inventory',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './add.component.html'
})
export class AddComponentInventory implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private productsService = inject(ProductsService);

  inventoryForm!: FormGroup;
  products$: Observable<Product[]> = this.store.select(selectAllProducts);
  
  // SKU Search
  skuSearchControl = new FormControl('');
  allProducts: Product[] = [];
  allSkus: Array<{sku: string, productId: string, productTitle: string, color?: string, size?: string}> = [];
  filteredSkus = signal<Array<{sku: string, productId: string, productTitle: string, color?: string, size?: string}>>([]);
  showSkuDropdown = signal(false);
  selectedSkuInfo = signal<{sku: string, productId: string, productTitle: string} | null>(null);

  ngOnInit(): void {
    this.store.dispatch(ProductsActions.loadProducts());
    this.loadProductsForSkuSearch();
    this.initForm();
    this.setupSkuSearch();
  }

  loadProductsForSkuSearch(): void {
    this.productsService.getAllProducts().subscribe({
      next: (products) => {
        this.allProducts = products;
        this.extractAllSkus();
      },
      error: () => {}
    });
  }

  extractAllSkus(): void {
    const skus: Array<{sku: string, productId: string, productTitle: string, color?: string, size?: string}> = [];
    
    this.allProducts.forEach(product => {
      if (product.variants && product.variants.length > 0) {
        product.variants.forEach(variant => {
          if (variant.sku) {
            skus.push({
              sku: variant.sku,
              productId: product._id || product.id || '',
              productTitle: product.title,
              color: variant.attributes?.['color'],
              size: variant.attributes?.['size']
            });
          }
        });
      }
    });
    
    this.allSkus = skus;
    this.filteredSkus.set(skus);
  }

  setupSkuSearch(): void {
    this.skuSearchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(searchTerm => {
      this.filterSkus(searchTerm || '');
    });
  }

  filterSkus(searchTerm: string): void {
    if (!searchTerm.trim()) {
      this.filteredSkus.set(this.allSkus);
      return;
    }
    
    const term = searchTerm.toLowerCase();
    const filtered = this.allSkus.filter(item => 
      item.sku.toLowerCase().includes(term) ||
      item.productTitle.toLowerCase().includes(term) ||
      item.color?.toLowerCase().includes(term) ||
      item.size?.toLowerCase().includes(term)
    );
    
    this.filteredSkus.set(filtered);
  }

  selectSku(skuItem: {sku: string, productId: string, productTitle: string, color?: string, size?: string}): void {
    // Update form controls
    this.inventoryForm.patchValue({
      sku: skuItem.sku.toUpperCase(),
      productId: skuItem.productId
    });
    
    // Update search control
    this.skuSearchControl.setValue(skuItem.sku, { emitEvent: false });
    
    // Set selected info
    this.selectedSkuInfo.set({
      sku: skuItem.sku,
      productId: skuItem.productId,
      productTitle: skuItem.productTitle
    });
    
    // Close dropdown
    this.showSkuDropdown.set(false);
  }

  onSkuSearchFocus(): void {
    this.showSkuDropdown.set(true);
  }

  onSkuSearchBlur(): void {
    setTimeout(() => this.showSkuDropdown.set(false), 200);
  }

  initForm(): void {
    this.inventoryForm = new FormGroup({
      sku: new FormControl('', [Validators.required, Validators.pattern(/^[A-Z0-9-]+$/)]),
      productId: new FormControl('', [Validators.required]),
      stock: new FormControl(0, [Validators.required, Validators.min(0)]),
      reserved: new FormControl(0, [Validators.min(0)]),
      location: new FormControl('', [Validators.required]),
      reorderPoint: new FormControl(10, [Validators.min(0)]),
      maxStock: new FormControl(1000, [Validators.min(0)]),
      notes: new FormControl('')
    });
  }

  onSubmit(): void {
    if (this.inventoryForm.invalid) {
      Object.keys(this.inventoryForm.controls).forEach(key => {
        this.inventoryForm.get(key)?.markAsTouched();
      });
      return;
    }

    const formValue = this.inventoryForm.value;
    
    const inventoryData: InventoryCreateDto = {
      sku: formValue.sku.toUpperCase(),
      productId: formValue.productId,
      stock: formValue.stock,
      reserved: formValue.reserved || 0,
      location: formValue.location,
      meta: {
        reorderPoint: formValue.reorderPoint || 10,
        maxStock: formValue.maxStock || 1000,
        notes: formValue.notes || ''
      }
    };

    this.store.dispatch(InventoryActions.createInventoryItem({ item: inventoryData }));
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/inventory']);
  }
}
