import { Component, OnInit, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, FormControl, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, startWith, map } from 'rxjs/operators';
import { OrderCreateDto, OrderItem, Order } from '../../../../../core/models/order.model';
import { User } from '../../../../../core/models/user.model';
import { Product } from '../../../../../core/models/products.model';
import { AuthService } from '../../../../../core/services/auth.service';
import { OrderService } from '../../../../../core/services/order.service';
import { ProductsService } from '../../../../../core/services/products.service';
import * as OrderActions from '../../../../../state/order/order.actions';

@Component({
  selector: 'app-add-order',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './add.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddComponentOrder implements OnInit {
  orderForm!: FormGroup;
  isLoadingLocation = signal(false);
  locationData = signal<any>(null);
  isCreatingOrder = signal(false);
  isCheckingOrderId = signal(false);
  orderIdExists = signal(false);

  // Order ID search
  orderIdSearchControl = new FormControl('');
  filteredOrders$!: Observable<Order[]>;
  allOrders: Order[] = [];
  showOrderDropdown = false;
  selectedOrder: Order | null = null;

  // User ID search
  userSearchControl = new FormControl('');
  filteredUsers$!: Observable<User[]>;
  allUsers: User[] = [];
  showUserDropdown = false;
  selectedUser: User | null = null;

  // Product/SKU search
  allProducts: Product[] = [];
  productSearchControls: FormControl[] = [];
  filteredProducts: Observable<Product[]>[] = [];
  showProductDropdown: boolean[] = [];
  selectedProducts: (Product | null)[] = [];

  constructor(
    private fb: FormBuilder,
    private store: Store,
    private actions$: Actions,
    private router: Router,
    private http: HttpClient,
    private authService: AuthService,
    private orderService: OrderService,
    private productsService: ProductsService
  ) {
    // Listen for order creation success/failure to stop loading
    this.actions$.pipe(
      ofType(
        OrderActions.createOrderSuccess,
        OrderActions.createOrderFailure
      )
    ).subscribe(() => {
      this.isCreatingOrder.set(false);
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.fetchIpAndLocation();
    this.setupOrderSearch();
    this.setupUserSearch();
    this.setupProductSearch();
    this.setupOrderIdValidation();
  }

  initForm(): void {
    this.orderForm = this.fb.group({
      orderId: ['', [Validators.required, Validators.pattern(/^[A-Z0-9-]+$/)]],
      userId: ['', Validators.required],
      items: this.fb.array([this.createItemFormGroup()], Validators.required),
      discount: [0, [Validators.min(0)]],
      shippingCharges: [0, [Validators.min(0)]],
      currency: ['INR', Validators.required],
      paymentProvider: ['cod', Validators.required], // Payment method: cod, razorpay, stripe
      address: this.fb.group({
        label: [''],
        name: ['', Validators.required],
        line1: ['', Validators.required],
        line2: [''],
        city: ['', Validators.required],
        state: ['', Validators.required],
        country: ['', Validators.required],
        pincode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
        phone: ['', [Validators.required, Validators.pattern(/^\+?\d{1,4}[\s-]?\d{6,14}$/)]]
      }),
      notes: ['']
    });
  }

  createItemFormGroup(): FormGroup {
    return this.fb.group({
      productId: [''],
      sku: ['', Validators.required],
      title: ['', Validators.required],
      qty: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]]
    });
  }

  get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  get address(): FormGroup {
    return this.orderForm.get('address') as FormGroup;
  }

  fetchIpAndLocation(): void {
    this.isLoadingLocation.set(true);
    
    // Use ipapi.co directly which provides IP and location in one call
    this.http.get<any>('https://ipapi.co/json/').subscribe({
      next: (locationData) => {
        this.locationData.set(locationData);
        this.populateAddressFromLocation(locationData);
        this.isLoadingLocation.set(false);
      },
      error: () => {
        this.isLoadingLocation.set(false);
      }
    });
  }

  populateAddressFromLocation(data: any): void {
    if (data && !data.error) {
      // Format phone with country calling code
      const phoneWithCode = data.country_calling_code ? `${data.country_calling_code}` : '';
      
      this.address.patchValue({
        city: data.city || '',
        state: data.region || '',
        country: data.country_name || '',
        pincode: data.postal || '',
        phone: phoneWithCode
      });
    }
  }

  generateUniqueOrderId(): void {
    let orderId: string = '';
    let isUnique = false;
    
    // Keep generating until we find a unique ID
    while (!isUnique) {
      // Generate format: ORD-YYYYMMDD-XXXX (e.g., ORD-20251205-A1B2)
      const date = new Date();
      const dateStr = date.getFullYear().toString() + 
                     (date.getMonth() + 1).toString().padStart(2, '0') + 
                     date.getDate().toString().padStart(2, '0');
      const random = Math.random().toString(36).substring(2, 6).toUpperCase();
      orderId = `ORD-${dateStr}-${random}`;
      
      // Check if this ID already exists
      isUnique = !this.allOrders.some(order => 
        order.orderId?.toUpperCase() === orderId.toUpperCase()
      );
    }
    
    // Set the generated ID in the form
    this.orderForm.patchValue({ orderId });
    this.orderIdSearchControl.setValue(orderId);
  }

  setupOrderIdValidation(): void {
    // Real-time validation for order ID uniqueness
    this.orderForm.get('orderId')?.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe((orderId: string) => {
      if (orderId && orderId.length > 0) {
        this.isCheckingOrderId.set(true);
        const exists = this.allOrders.some(order => 
          order.orderId?.toUpperCase() === orderId.toUpperCase()
        );
        this.orderIdExists.set(exists);
        this.isCheckingOrderId.set(false);
      } else {
        this.orderIdExists.set(false);
        this.isCheckingOrderId.set(false);
      }
    });
  }

  setupOrderSearch(): void {
    // Load all orders
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.allOrders = orders;
      },
      error: () => {}
    });

    // Setup search with debounce
    this.filteredOrders$ = this.orderIdSearchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      map(searchTerm => this.filterOrders(searchTerm || ''))
    );
  }

  filterOrders(searchTerm: string): Order[] {
    if (!Array.isArray(this.allOrders) || this.allOrders.length === 0) {
      return [];
    }
    
    // Filter by selected user if available
    let ordersToSearch = this.allOrders;
    if (this.selectedUser) {
      ordersToSearch = this.allOrders.filter(order => order.userId === this.selectedUser!._id);
    }
    
    if (!searchTerm.trim()) {
      return ordersToSearch.slice(0, 10); // Show first 10 orders
    }
    const term = searchTerm.toUpperCase();
    return ordersToSearch.filter(order => 
      order.orderId?.toUpperCase().includes(term) ||
      order._id?.toLowerCase().includes(term.toLowerCase())
    ).slice(0, 10);
  }

  selectOrder(order: Order): void {
    this.selectedOrder = order;
    this.orderForm.patchValue({ orderId: order.orderId });
    this.orderIdSearchControl.setValue(order.orderId);
    this.showOrderDropdown = false;
  }

  onOrderSearchFocus(): void {
    this.showOrderDropdown = true;
  }

  onOrderSearchBlur(): void {
    setTimeout(() => {
      this.showOrderDropdown = false;
    }, 200);
  }

  setupUserSearch(): void {
    // Load all users
    this.authService.getAllUsers().subscribe({
      next: (users) => {
        this.allUsers = users;
      },
      error: () => {}
    });

    // Setup search with debounce
    this.filteredUsers$ = this.userSearchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      map(searchTerm => this.filterUsers(searchTerm || ''))
    );
  }

  filterUsers(searchTerm: string): User[] {
    if (!Array.isArray(this.allUsers) || this.allUsers.length === 0) {
      return [];
    }
    if (!searchTerm.trim()) {
      return this.allUsers.slice(0, 10); // Show first 10 users
    }
    const term = searchTerm.toLowerCase();
    return this.allUsers.filter(user => 
      user.email?.toLowerCase().includes(term) ||
      user.username?.toLowerCase().includes(term) ||
      user.fullName?.toLowerCase().includes(term) ||
      user._id?.toLowerCase().includes(term)
    ).slice(0, 10);
  }

  selectUser(user: User): void {
    this.selectedUser = user;
    
    // Update userId
    this.orderForm.patchValue({ userId: user._id });
    
    // Auto-populate address fields if available
    if (user.fullName || user.phone) {
      this.orderForm.get('address')?.patchValue({
        ...(user.fullName && { name: user.fullName }),
        ...(user.phone && { phone: user.phone })
      });
    }
    
    this.userSearchControl.setValue(user.email || user.username || user._id || '');
    this.showUserDropdown = false;
    
    // Reset order selection and trigger order list update for this user
    this.selectedOrder = null;
    this.orderForm.patchValue({ orderId: '' });
    this.orderIdSearchControl.setValue('', { emitEvent: true });
  }

  onUserSearchFocus(): void {
    this.showUserDropdown = true;
  }

  onUserSearchBlur(): void {
    setTimeout(() => {
      this.showUserDropdown = false;
    }, 200);
  }

  setupProductSearch(): void {
    // Load all products
    this.productsService.getAllProducts().subscribe({
      next: (products) => {
        this.allProducts = products;
      },
      error: () => {}
    });

    // Setup search for initial item
    this.setupProductSearchForItem(0);
  }

  setupProductSearchForItem(index: number): void {
    // Create search control for this item if it doesn't exist
    if (!this.productSearchControls[index]) {
      this.productSearchControls[index] = new FormControl('');
    }

    // Setup filtered products observable
    this.filteredProducts[index] = this.productSearchControls[index].valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      map(searchTerm => this.filterProducts(searchTerm || ''))
    );

    // Initialize dropdown state
    this.showProductDropdown[index] = false;
    this.selectedProducts[index] = null;
  }

  filterProducts(searchTerm: string): Product[] {
    if (!Array.isArray(this.allProducts) || this.allProducts.length === 0) {
      return [];
    }
    if (!searchTerm.trim()) {
      return this.allProducts.slice(0, 10);
    }
    const term = searchTerm.toLowerCase();
    return this.allProducts.filter(product =>
      product.title?.toLowerCase().includes(term) ||
      product.variants?.some(v => v.sku?.toLowerCase().includes(term)) ||
      product.slug?.toLowerCase().includes(term)
    ).slice(0, 10);
  }

  selectProduct(index: number, product: Product, variantIndex?: number): void {
    this.selectedProducts[index] = product;
    
    // Get the variant or use main product
    const variant = variantIndex !== undefined && product.variants?.[variantIndex];
    const sku = variant ? variant.sku : product.slug || '';
    const price = variant ? variant.price : (product.salePrice || product.price);

    // Update the form
    const item = this.items.at(index);
    item.patchValue({
      productId: product._id || product.id,
      sku: sku,
      title: product.title,
      unitPrice: price
    });

    this.productSearchControls[index].setValue(product.title);
    this.showProductDropdown[index] = false;
  }

  onProductSearchFocus(index: number): void {
    this.showProductDropdown[index] = true;
  }

  onProductSearchBlur(index: number): void {
    setTimeout(() => {
      this.showProductDropdown[index] = false;
    }, 200);
  }

  addItem(): void {
    const newIndex = this.items.length;
    this.items.push(this.createItemFormGroup());
    this.setupProductSearchForItem(newIndex);
  }

  removeItem(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
      // Clean up search controls
      this.productSearchControls.splice(index, 1);
      this.filteredProducts.splice(index, 1);
      this.showProductDropdown.splice(index, 1);
      this.selectedProducts.splice(index, 1);
    }
  }

  getItemSubtotal(index: number): number {
    const item = this.items.at(index);
    const qty = item.get('qty')?.value || 0;
    const unitPrice = item.get('unitPrice')?.value || 0;
    return qty * unitPrice;
  }

  calculateSubtotal(): number {
    let subtotal = 0;
    for (let i = 0; i < this.items.length; i++) {
      subtotal += this.getItemSubtotal(i);
    }
    return subtotal;
  }

  calculateTotal(): number {
    const subtotal = this.calculateSubtotal();
    const discount = this.orderForm.get('discount')?.value || 0;
    const shippingCharges = this.orderForm.get('shippingCharges')?.value || 0;
    return subtotal - discount + shippingCharges;
  }

  getTotalQuantity(): number {
    return this.items.controls.reduce((sum: number, item: any) => {
      return sum + (item.get('qty')?.value || 0);
    }, 0);
  }

  onSubmit(): void {
    // Check if order ID already exists
    if (this.orderIdExists()) {
      alert('This Order ID already exists. Please use a unique Order ID.');
      return;
    }

    if (this.orderForm.valid) {
      const formValue = this.orderForm.value;
      
      const items: OrderItem[] = formValue.items.map((item: any) => ({
        productId: item.productId || undefined,
        sku: item.sku,
        title: item.title,
        qty: item.qty,
        unitPrice: item.unitPrice,
        totalPrice: item.qty * item.unitPrice
      }));

      // Generate order ID (format: ORD-YYYYMMDD-XXXXX)
      const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
      const generatedOrderId = `ORD-${timestamp}-${randomSuffix}`;

      const orderData: OrderCreateDto = {
        orderId: generatedOrderId,
        userId: formValue.userId,
        items: items,
        subtotal: this.calculateSubtotal(),
        discount: formValue.discount || 0,
        shippingCharges: formValue.shippingCharges || 0,
        totalAmount: this.calculateTotal(),
        currency: formValue.currency,
        address: formValue.address,
        paymentProvider: { 
          provider: formValue.paymentProvider || 'cod'
        },
        meta: formValue.notes ? { notes: formValue.notes } : undefined
      };

      this.isCreatingOrder.set(true);
      this.store.dispatch(OrderActions.createOrder({ orderData }));
    } else {
      Object.keys(this.orderForm.controls).forEach(key => {
        const control = this.orderForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });

      this.items.controls.forEach((item) => {
        Object.keys((item as FormGroup).controls).forEach(key => {
          const control = item.get(key);
          if (control?.invalid) {
            control.markAsTouched();
          }
        });
      });

      Object.keys(this.address.controls).forEach(key => {
        const control = this.address.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/dashboard/orders']);
  }
}
