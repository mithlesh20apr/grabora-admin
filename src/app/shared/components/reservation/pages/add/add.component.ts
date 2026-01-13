import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, startWith, map } from 'rxjs/operators';
import { ReservationCreateDto, ReservationItem } from '../../../../../core/models/reservation.model';
import { User } from '../../../../../core/models/user.model';
import { AuthService } from '../../../../../core/services/auth.service';
import * as ReservationActions from '../../../../../state/reservation/reservation.actions';

@Component({
  selector: 'app-add-reservation',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add.component.html'
})
export class AddComponentReservation implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private authService = inject(AuthService);

  reservationForm!: FormGroup;
  userSearchControl = new FormControl('');
  filteredUsers$!: Observable<User[]>;
  allUsers: User[] = [];
  showUserDropdown = false;
  selectedUser: User | null = null;

  ngOnInit(): void {
    this.initForm();
    this.setupUserSearch();
  }

  setupUserSearch(): void {
    // Load all users initially
    this.authService.getAllUsers().subscribe({
      next: (users) => {
        this.allUsers = Array.isArray(users) ? users : [];
      },
      error: () => {
        this.allUsers = [];
      }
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
    this.reservationForm.patchValue({ userId: user._id });
    this.userSearchControl.setValue(user.email || user.username || user._id || '');
    this.showUserDropdown = false;
  }

  onUserSearchFocus(): void {
    this.showUserDropdown = true;
  }

  onUserSearchBlur(): void {
    // Delay to allow click on dropdown item
    setTimeout(() => {
      this.showUserDropdown = false;
    }, 200);
  }

  initForm(): void {
    this.reservationForm = new FormGroup({
      reservationId: new FormControl('', [Validators.required, Validators.pattern(/^[A-Z0-9-]+$/)]),
      userId: new FormControl('', [Validators.required]),
      expiresAt: new FormControl('', [Validators.required]),
      notes: new FormControl(''),
      items: new FormArray([])
    });

    // Add one item by default
    this.addItem();
  }

  get items(): FormArray {
    return this.reservationForm.get('items') as FormArray;
  }

  addItem(): void {
    const itemGroup = new FormGroup({
      sku: new FormControl('', [Validators.required]),
      qty: new FormControl(1, [Validators.required, Validators.min(1)]),
      unitPrice: new FormControl(0, [Validators.required, Validators.min(0)])
    });
    this.items.push(itemGroup);
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
  }

  getTotalQuantity(): number {
    return this.items.value.reduce((sum: number, item: ReservationItem) => sum + (item.qty || 0), 0);
  }

  getTotalValue(): number {
    return this.items.value.reduce((sum: number, item: ReservationItem) => 
      sum + ((item.qty || 0) * (item.unitPrice || 0)), 0
    );
  }

  onSubmit(): void {
    if (this.reservationForm.invalid) {
      Object.keys(this.reservationForm.controls).forEach(key => {
        this.reservationForm.get(key)?.markAsTouched();
      });
      this.items.controls.forEach(control => {
        Object.keys((control as FormGroup).controls).forEach(key => {
          control.get(key)?.markAsTouched();
        });
      });
      return;
    }

    const formValue = this.reservationForm.value;
    
    const reservationData: ReservationCreateDto = {
      reservationId: formValue.reservationId.toUpperCase(),
      userId: formValue.userId,
      items: formValue.items,
      expiresAt: new Date(formValue.expiresAt),
      meta: {
        notes: formValue.notes || ''
      }
    };

    this.store.dispatch(ReservationActions.createReservation({ reservation: reservationData }));
  }

  onCancel(): void {
    this.userSearchControl.setValue('');
    this.selectedUser = null;
    this.router.navigate(['/dashboard/reservations']);
  }
}
