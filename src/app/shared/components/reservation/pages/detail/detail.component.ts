import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, filter, take } from 'rxjs';
import { Reservation, ReservationUpdateDto, ReservationStatus } from '../../../../../core/models/reservation.model';
import * as ReservationActions from '../../../../../state/reservation/reservation.actions';
import { selectReservationById } from '../../../../../state/reservation/reservation.selectors';

@Component({
  selector: 'app-detail-reservation',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.css']
})
export class DetailComponentReservation implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  reservationForm!: FormGroup;
  currentReservation: Reservation | null = null;
  reservationId: string = '';
  isLoading = true;
  isEditing = false;

  ngOnInit(): void {
    this.reservationId = this.route.snapshot.paramMap.get('id') || '';
    
    if (this.reservationId) {
      this.store.dispatch(ReservationActions.loadReservationById({ id: this.reservationId }));
      
      this.store.select(selectReservationById(this.reservationId))
        .pipe(
          filter(reservation => !!reservation),
          take(1)
        )
        .subscribe(reservation => {
          this.currentReservation = reservation as Reservation;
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
    this.reservationForm = new FormGroup({
      userId: new FormControl({ value: '', disabled: true }, [Validators.required]),
      expiresAt: new FormControl('', [Validators.required]),
      notes: new FormControl(''),
      items: new FormArray([])
    });
  }

  populateForm(): void {
    if (this.currentReservation) {
      this.reservationForm.patchValue({
        userId: this.currentReservation.userId,
        expiresAt: new Date(this.currentReservation.expiresAt).toISOString().slice(0, 16),
        notes: this.currentReservation.meta?.notes || ''
      });

      // Populate items
      this.currentReservation.items.forEach(item => {
        const itemGroup = new FormGroup({
          sku: new FormControl({ value: item.sku, disabled: true }),
          qty: new FormControl(item.qty, [Validators.required, Validators.min(1)]),
          unitPrice: new FormControl(item.unitPrice, [Validators.required, Validators.min(0)])
        });
        this.items.push(itemGroup);
      });

      // Disable form if not in editing mode or if status is not reserved
      if (!this.isEditing || this.currentReservation.status !== 'reserved') {
        this.reservationForm.disable();
      }
    }
  }

  get items(): FormArray {
    return this.reservationForm.get('items') as FormArray;
  }

  getTotalQuantity(): number {
    return this.items.value.reduce((sum: number, item: any) => sum + (item.qty || 0), 0);
  }

  getTotalValue(): number {
    return this.items.value.reduce((sum: number, item: any) => sum + ((item.qty || 0) * (item.unitPrice || 0)), 0);
  }

  getStatusClass(status: ReservationStatus): string {
    const classes: { [key: string]: string } = {
      'reserved': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'fulfilled': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'released': 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
      'expired': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      'cancelled': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.reservationForm.enable();
      this.reservationForm.get('userId')?.disable();
      this.items.controls.forEach(control => {
        control.get('sku')?.disable();
      });
    } else {
      this.reservationForm.disable();
      this.populateForm();
    }
  }

  onSubmit(): void {
    if (this.reservationForm.invalid || !this.currentReservation) {
      return;
    }

    const formValue = this.reservationForm.getRawValue();
    
    const updateData: ReservationUpdateDto = {
      expiresAt: new Date(formValue.expiresAt),
      items: formValue.items,
      meta: {
        notes: formValue.notes || ''
      }
    };

    this.store.dispatch(ReservationActions.updateReservation({ 
      id: this.currentReservation._id || this.currentReservation.reservationId, 
      reservation: updateData 
    }));
    
    this.isEditing = false;
    this.reservationForm.disable();
  }

  onFulfill(): void {
    if (this.currentReservation && confirm('Fulfill this reservation?')) {
      this.store.dispatch(ReservationActions.fulfillReservation({ 
        id: this.currentReservation._id! 
      }));
    }
  }

  onCancelReservation(): void {
    if (this.currentReservation && confirm('Cancel this reservation? This action cannot be undone.')) {
      this.store.dispatch(ReservationActions.cancelReservation({ 
        id: this.currentReservation._id! 
      }));
    }
  }

  onDelete(): void {
    if (this.currentReservation && confirm('Are you sure you want to delete this reservation?')) {
      this.store.dispatch(ReservationActions.deleteReservation({ 
        id: this.currentReservation._id! 
      }));
      this.router.navigate(['/dashboard/reservations']);
    }
  }

  onCancel(): void {
    if (this.isEditing) {
      this.toggleEdit();
    } else {
      this.router.navigate(['/dashboard/reservations']);
    }
  }
}
