import { Component, inject } from '@angular/core';
import { ModalService } from '../../../services/modal.service';
import { CommonModule } from '@angular/common';
import { InputFieldComponent } from '../../form/input/input-field.component';
import { ButtonComponent } from '../../ui/button/button.component';
import { LabelComponent } from '../../form/label/label.component';
import { ModalComponent } from '../../ui/modal/modal.component';
import { loadCurrentUserProfile, updateUserProfile, updateUserProfileSuccess } from '../../../../state/auth/auth.actions';
import { selectCurrentUser } from '../../../../state/auth/auth.selectors';
import { User, Address } from '../../../../core/models/user.model';
import { first, Observable, Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';
import { FormControl, FormGroup, FormsModule, Validators } from "@angular/forms";
import { ReactiveFormsModule } from "@angular/forms";
import { ToastrService } from 'ngx-toastr';
import { Actions, ofType } from '@ngrx/effects';
@Component({
  selector: 'app-user-address-card',
  imports: [
    CommonModule,
    InputFieldComponent,
    ButtonComponent,
    LabelComponent,
    ModalComponent,
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './user-address-card.component.html',
  styles: ``
})
export class UserAddressCardComponent {
 private store: Store = inject(Store);
  private actions$ = inject(Actions);
  user$: Observable<User | null> = this.store.select(selectCurrentUser as any);
  user: User | null = null;
  addresses: Address[] = [];
  selectedAddressIndex: number = 0;
  private destroy$ = new Subject<void>();
  constructor() {}
  addressForm!: FormGroup;
  private toastr = inject(ToastrService);
  isOpen = false;
  openModal(index: number = 0) { 
    this.selectedAddressIndex = index;
    this.patchAddressForm(index);
    this.isOpen = true; 
  }
  closeModal() { this.isOpen = false; }

  ngOnInit() {
    this.store.dispatch(loadCurrentUserProfile());
    // Close modal exactly when update profile succeeds (action-based)
    this.actions$
      .pipe(ofType(updateUserProfileSuccess), takeUntil(this.destroy$))
      .subscribe(() => {
        this.isOpen = false;
       // try { window.location.reload(); } catch {}
      });
    
    // Build address form
    this.addressForm = new FormGroup({
      name: new FormControl('', Validators.required),
      label: new FormControl('', Validators.required),
      line1: new FormControl('', Validators.required),
      city: new FormControl('', Validators.required),
      state: new FormControl('', Validators.required),
      country: new FormControl('', Validators.required),
      pincode: new FormControl('', Validators.required),
      phone: new FormControl(''),
      isDefault: new FormControl(false),
    });

    // Load user and addresses
    this.user$.pipe(takeUntil(this.destroy$)).subscribe(user => {
      this.user = user;
      if (user && user.address) {
        this.addresses = user.address;
      }
    });
  }

  patchAddressForm(index: number) {
    if (this.addresses && this.addresses[index]) {
      const addr = this.addresses[index];
      this.addressForm.patchValue({
        name: addr.name || '',
        label: addr.label || '',
        line1: addr.line1 || '',
        city: addr.city || '',
        state: addr.state || '',
        country: addr.country || '',
        pincode: addr.pincode || '',
        phone: addr.phone || '',
        isDefault: addr.isDefault || false,
      });
    }
  }

  get defaultAddress(): Address | null {
    return this.addresses.find(a => a.isDefault) || this.addresses[0] || null;
  }
  // ngOnDestroy(): void {
  //   this.destroy$.next();
  //   this.destroy$.complete();
  // }

  get avatarUrl(): string {
    if (!this.user) return '/assets/images/default-avatar.png';
    const a = this.user.avatar as any;
    if (!a) return '/assets/images/default-avatar.png';
    if (typeof a === 'string') return a;
    return a.url || a.localPath || '/assets/images/default-avatar.png';
  }
  handleSave() {
    if (this.addressForm.invalid) {
      this.toastr.error('Please fill all required fields');
      return;
    }

    const formValue = this.addressForm.value;
    const base = this.user || {} as User;
    const updatedAddresses = [...(this.addresses || [])];
    
    // Update the selected address
    if (updatedAddresses[this.selectedAddressIndex]) {
      updatedAddresses[this.selectedAddressIndex] = {
        ...updatedAddresses[this.selectedAddressIndex],
        ...formValue
      };
    }

    const payload: User = {
      ...base,
      address: updatedAddresses
    };

    try {
      this.store.dispatch(updateUserProfile({ user: payload }));
    } catch (e) {
      this.toastr.error('Failed to update address');
    }
  }
}
