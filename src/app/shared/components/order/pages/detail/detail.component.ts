import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil, filter, take } from 'rxjs/operators';
import { Order, OrderStatus, PaymentStatus, OrderUpdateDto } from '../../../../../core/models/order.model';
import * as OrderActions from '../../../../../state/order/order.actions';
import * as OrderSelectors from '../../../../../state/order/order.selectors';

@Component({
  selector: 'app-detail-order',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './detail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DetailComponentOrder implements OnInit, OnDestroy {
  order$: Observable<Order | null | undefined>;
  loading$: Observable<boolean>;
  orderForm!: FormGroup;
  isEditing = false;
  private destroy$ = new Subject<void>();
  private orderId!: string;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private store: Store
  ) {
    this.order$ = this.store.select(OrderSelectors.selectCurrentOrder);
    this.loading$ = this.store.select(OrderSelectors.selectOrderLoading);
  }

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        this.orderId = params['id'];
        this.store.dispatch(OrderActions.loadOrderById({ id: this.orderId }));
      });

    this.order$
      .pipe(
        filter((order): order is Order => !!order),
        take(1)
      )
      .subscribe(order => {
        this.initForm(order);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm(order: Order): void {
    const itemsArray = this.fb.array(
      order.items.map(item => this.fb.group({
        productId: [item.productId || ''],
        variantId: [item.variantId || ''],
        sku: [{ value: item.sku, disabled: true }],
        title: [item.title, Validators.required],
        qty: [item.qty, [Validators.required, Validators.min(1)]],
        unitPrice: [item.unitPrice, [Validators.required, Validators.min(0)]],
        image: [item.image || '']
      }))
    );

    this.orderForm = this.fb.group({
      items: itemsArray,
      discount: [order.discount, [Validators.min(0)]],
      tax: [order.tax || 0, [Validators.min(0)]],
      shippingCharges: [order.shippingCharges, [Validators.min(0)]],
      notes: [order.notes || ''],
      address: this.fb.group({
        label: [order.address.label],
        name: [order.address.name, Validators.required],
        line1: [order.address.line1, Validators.required],
        line2: [order.address.line2],
        city: [order.address.city, Validators.required],
        state: [order.address.state, Validators.required],
        country: [order.address.country, Validators.required],
        pincode: [order.address.pincode, [Validators.required, Validators.pattern(/^\d{6}$/)]],
        phone: [order.address.phone, [Validators.required, Validators.pattern(/^\d{10}$/)]]
      }),
      fulfillment: this.fb.group({
        warehouseId: [order.fulfillment?.warehouseId || ''],
        trackingId: [order.fulfillment?.trackingId || ''],
        shiprocketOrderId: [order.fulfillment?.shiprocketOrderId || ''],
        shipmentId: [order.fulfillment?.shipmentId || ''],
        awbCode: [order.fulfillment?.awbCode || ''],
        carrier: [order.fulfillment?.carrier || ''],
        courierName: [order.fulfillment?.courierName || ''],
        status: [order.fulfillment?.status || ''],
        weight: [order.fulfillment?.weight || ''],
        labelUrl: [order.fulfillment?.labelUrl || ''],
        invoiceUrl: [order.fulfillment?.invoiceUrl || ''],
        pickupScheduled: [order.fulfillment?.pickupScheduled || false],
        pickupDate: [order.fulfillment?.pickupDate || ''],
        deliveredAt: [order.fulfillment?.deliveredAt || ''],
        cancelledAt: [order.fulfillment?.cancelledAt || '']
      })
    });

    this.orderForm.disable();
  }

  get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  get address(): FormGroup {
    return this.orderForm.get('address') as FormGroup;
  }

  get fulfillment(): FormGroup {
    return this.orderForm.get('fulfillment') as FormGroup;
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
    const tax = this.orderForm.get('tax')?.value || 0;
    const shippingCharges = this.orderForm.get('shippingCharges')?.value || 0;
    return subtotal - discount + tax + shippingCharges;
  }

  getTotalQuantity(): number {
    return this.items.controls.reduce((sum: number, item: any) => {
      return sum + (item.get('qty')?.value || 0);
    }, 0);
  }

  getOrderStatusClass(status: OrderStatus): string {
    const statusClasses: Record<OrderStatus, string> = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      packed: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      shipped: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
      out_for_delivery: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200',
      delivered: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      cancelled: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      returned: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
    };
    return statusClasses[status] || '';
  }

  getPaymentStatusClass(status: PaymentStatus): string {
    const statusClasses: Record<PaymentStatus, string> = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      paid: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      refunded: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
      partially_refunded: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
    };
    return statusClasses[status] || '';
  }

  canEdit(status: OrderStatus): boolean {
    return ['pending', 'confirmed'].includes(status);
  }

  canUpdateStatus(status: OrderStatus): boolean {
    return ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery'].includes(status);
  }

  canCancel(status: OrderStatus): boolean {
    return ['pending', 'confirmed', 'packed'].includes(status);
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.orderForm.enable();
      this.items.controls.forEach((item) => {
        item.get('sku')?.disable();
      });
    } else {
      this.orderForm.disable();
      this.order$
        .pipe(
          filter((order): order is Order => !!order),
          take(1)
        )
        .subscribe(order => {
          this.initForm(order);
        });
    }
  }

  onSubmit(): void {
    if (this.orderForm.valid) {
      const formValue = this.orderForm.getRawValue();
      
      const updateData: OrderUpdateDto = {
        items: formValue.items.map((item: any) => ({
          productId: item.productId || undefined,
          sku: item.sku,
          title: item.title,
          qty: item.qty,
          unitPrice: item.unitPrice,
          totalPrice: item.qty * item.unitPrice
        })),
        subtotal: this.calculateSubtotal(),
        discount: formValue.discount,
        shippingCharges: formValue.shippingCharges,
        totalAmount: this.calculateTotal(),
        address: formValue.address,
        fulfillment: formValue.fulfillment
      };

      this.store.dispatch(OrderActions.updateOrder({ 
        id: this.orderId, 
        orderData: updateData 
      }));
      this.isEditing = false;
      this.orderForm.disable();
    }
  }

  confirmOrder(): void {
    if (confirm('Are you sure you want to confirm this order?')) {
      this.order$.pipe(take(1)).subscribe(order => {
        if (order) {
          this.store.dispatch(OrderActions.updateOrder({ 
            id: this.orderId, 
            orderData: { ...order, status: 'confirmed' as OrderStatus } 
          }));
        }
      });
    }
  }

  packOrder(): void {
    if (confirm('Are you sure you want to mark this order as packed?')) {
      this.order$.pipe(take(1)).subscribe(order => {
        if (order) {
          this.store.dispatch(OrderActions.updateOrder({ 
            id: this.orderId, 
            orderData: { ...order, status: 'packed' as OrderStatus } 
          }));
        }
      });
    }
  }

  shipOrder(): void {
    if (confirm('Are you sure you want to mark this order as shipped?')) {
      this.order$.pipe(take(1)).subscribe(order => {
        if (order) {
          this.store.dispatch(OrderActions.updateOrder({ 
            id: this.orderId, 
            orderData: { ...order, status: 'shipped' as OrderStatus } 
          }));
        }
      });
    }
  }

  deliverOrder(): void {
    if (confirm('Are you sure you want to mark this order as delivered?')) {
      this.order$.pipe(take(1)).subscribe(order => {
        if (order) {
          this.store.dispatch(OrderActions.updateOrder({ 
            id: this.orderId, 
            orderData: { ...order, status: 'delivered' as OrderStatus } 
          }));
        }
      });
    }
  }

  cancelOrder(): void {
    if (confirm('Are you sure you want to cancel this order?')) {
      this.store.dispatch(OrderActions.cancelOrder({ id: this.orderId }));
    }
  }

  markAsPaid(): void {
    if (confirm('Are you sure you want to mark this order as paid?')) {
      this.order$.pipe(take(1)).subscribe(order => {
        if (order) {
          this.store.dispatch(OrderActions.updateOrder({ 
            id: this.orderId, 
            orderData: { ...order, paymentStatus: 'paid' as PaymentStatus } 
          }));
        }
      });
    }
  }

  deleteOrder(): void {
    if (confirm('Are you sure you want to permanently delete this order? This action cannot be undone.')) {
      this.store.dispatch(OrderActions.deleteOrder({ id: this.orderId }));
      this.router.navigate(['/dashboard/orders']);
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard/orders']);
  }
}
