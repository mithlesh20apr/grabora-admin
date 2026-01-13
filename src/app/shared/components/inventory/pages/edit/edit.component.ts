import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, filter, take } from 'rxjs';
import { InventoryItem, InventoryUpdateDto } from '../../../../../core/models/inventory.model';
import { Product } from '../../../../../core/models/products.model';
import * as InventoryActions from '../../../../../state/inventory/inventory.actions';
import * as ProductsActions from '../../../../../state/products/products.actions';
import { selectAllProducts } from '../../../../../state/products/products.selector';
import { selectInventoryBySKU } from '../../../../../state/inventory/inventory.selectors';

@Component({
  selector: 'app-edit-inventory',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit.component.html'
})
export class EditComponentInventory implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  inventoryForm!: FormGroup;
  products$: Observable<Product[]> = this.store.select(selectAllProducts);
  currentInventory: InventoryItem | null = null;
  sku: string = '';
  isLoading = true;

  ngOnInit(): void {
    this.store.dispatch(ProductsActions.loadProducts());
    this.sku = this.route.snapshot.paramMap.get('sku') || '';
    
    if (this.sku) {
      this.store.dispatch(InventoryActions.loadInventoryBySKU({ sku: this.sku }));
      
      this.store.select(selectInventoryBySKU(this.sku))
        .pipe(
          filter(inventory => !!inventory),
          take(1)
        )
        .subscribe(inventory => {
          this.currentInventory = inventory as InventoryItem;
          this.isLoading = false;
          this.initForm();
          this.populateForm();
        });
    } else {
      this.isLoading = false;
      this.initForm();
    }
  }

  initForm(): void {
    this.inventoryForm = new FormGroup({
      sku: new FormControl({ value: '', disabled: true }, [Validators.required]),
      productId: new FormControl('', [Validators.required]),
      stock: new FormControl(0, [Validators.required, Validators.min(0)]),
      reserved: new FormControl(0, [Validators.min(0)]),
      location: new FormControl('', [Validators.required]),
      reorderPoint: new FormControl(10, [Validators.min(0)]),
      maxStock: new FormControl(1000, [Validators.min(0)]),
      notes: new FormControl('')
    });
  }

  populateForm(): void {
    if (this.currentInventory) {
      this.inventoryForm.patchValue({
        sku: this.currentInventory.sku,
        productId: this.currentInventory.productId,
        stock: this.currentInventory.stock,
        reserved: this.currentInventory.reserved || 0,
        location: this.currentInventory.location,
        reorderPoint: this.currentInventory.meta?.reorderPoint || 10,
        maxStock: this.currentInventory.meta?.maxStock || 1000,
        notes: this.currentInventory.meta?.notes || ''
      });
    }
  }

  onSubmit(): void {
    if (this.inventoryForm.invalid) {
      Object.keys(this.inventoryForm.controls).forEach(key => {
        this.inventoryForm.get(key)?.markAsTouched();
      });
      return;
    }

    const formValue = this.inventoryForm.value;
    
    const updateData: InventoryUpdateDto = {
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

    this.store.dispatch(InventoryActions.updateInventoryItem({ 
      sku: this.sku, 
      item: updateData 
    }));
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/inventory']);
  }
}
