import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reservation } from '../../../../../core/models/reservation.model';
import * as ReservationActions from '../../../../../state/reservation/reservation.actions';
import { selectAllReservations } from '../../../../../state/reservation/reservation.selectors';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListComponentReservation implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  reservations$: Observable<Reservation[]> = this.store.select(selectAllReservations);
  filteredReservations$!: Observable<Reservation[]>;
  paginatedReservations$!: Observable<Reservation[]>;

  searchTerm = '';
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 0;
  Math = Math;

  ngOnInit(): void {
    this.store.dispatch(ReservationActions.loadReservations({ filters: {} }));
    this.filteredReservations$ = this.reservations$;
    this.updatePagination();
  }

  onSearch(): void {
    this.currentPage = 1;
    this.filteredReservations$ = this.reservations$.pipe(
      map(reservations => {
        if (!this.searchTerm.trim()) {
          return reservations;
        }
        const term = this.searchTerm.toLowerCase();
        return reservations.filter(reservation => 
          reservation.reservationId?.toLowerCase().includes(term) ||
          reservation.userId?.toLowerCase().includes(term)
        );
      })
    );
    this.updatePagination();
  }

  updatePagination(): void {
    this.paginatedReservations$ = this.filteredReservations$.pipe(
      map(reservations => {
        this.totalItems = reservations.length;
        this.totalPages = Math.ceil(reservations.length / this.itemsPerPage);
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        return reservations.slice(startIndex, startIndex + this.itemsPerPage);
      })
    );
  }

  getTotalItems(reservation: Reservation): number {
    return reservation.items.reduce((sum, item) => sum + item.qty, 0);
  }

  getTotalValue(reservation: Reservation): number {
    return reservation.items.reduce((sum, item) => sum + (item.qty * item.unitPrice), 0);
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'reserved': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'fulfilled': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'released': 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
      'expired': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      'cancelled': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }

  isExpiringSoon(expiresAt: Date): boolean {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const hoursUntilExpiry = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntilExpiry > 0 && hoursUntilExpiry < 24;
  }

  isExpired(expiresAt: Date): boolean {
    return new Date(expiresAt) < new Date();
  }

  onAdd(): void {
    this.router.navigate(['/dashboard/reservations/add']);
  }

  onView(id: string): void {
    this.router.navigate(['/dashboard/reservations/detail', id]);
  }

  onFulfill(reservation: Reservation): void {
    if (!reservation._id) {
      return;
    }
    if (confirm(`Fulfill reservation ${reservation.reservationId}?`)) {
      this.store.dispatch(ReservationActions.fulfillReservation({ id: reservation._id }));
    }
  }

  onCancel(reservation: Reservation): void {
    if (!reservation._id) {
      return;
    }
    if (confirm(`Cancel reservation ${reservation.reservationId}? This action cannot be undone.`)) {
      this.store.dispatch(ReservationActions.cancelReservation({ id: reservation._id }));
    }
  }

  onDelete(reservation: Reservation): void {
    if (!reservation._id) {
      return;
    }
    if (confirm(`Are you sure you want to delete reservation ${reservation.reservationId}?`)) {
      this.store.dispatch(ReservationActions.deleteReservation({ id: reservation._id }));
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

  goToPage(page: number): void {
    this.currentPage = page;
    this.updatePagination();
  }

  getPageNumbers(): number[] {
    const maxPages = 5;
    const half = Math.floor(maxPages / 2);
    let start = Math.max(1, this.currentPage - half);
    let end = Math.min(this.totalPages, start + maxPages - 1);
    
    if (end - start < maxPages - 1) {
      start = Math.max(1, end - maxPages + 1);
    }
    
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  truncateText(text: string, maxLength: number = 15): string {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }
}
