import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Reservation, ReservationCreateDto, ReservationUpdateDto, ReservationFilters } from '../models/reservation.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}reservations`;

  createReservation(reservation: ReservationCreateDto): Observable<Reservation> {
    return this.http.post<{ success: boolean; data: Reservation }>(this.apiUrl, reservation)
      .pipe(map(response => response.data));
  }

  getAllReservations(filters?: ReservationFilters): Observable<Reservation[]> {
    let url = this.apiUrl;
    const params: string[] = [];
    
    if (filters) {
      if (filters.userId) params.push(`userId=${filters.userId}`);
      if (filters.status) params.push(`status=${filters.status}`);
      if (filters.expiresAfter) params.push(`expiresAfter=${filters.expiresAfter.toISOString()}`);
      if (filters.expiresBefore) params.push(`expiresBefore=${filters.expiresBefore.toISOString()}`);
    }
    
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }

    return this.http.get<{ success: boolean; data: Reservation[] }>(url)
      .pipe(map(response => response.data));
  }

  getReservationById(id: string): Observable<Reservation> {
    return this.http.get<{ success: boolean; data: Reservation }>(`${this.apiUrl}/${id}`)
      .pipe(map(response => response.data));
  }

  getReservationByReservationId(reservationId: string): Observable<Reservation> {
    return this.http.get<{ success: boolean; data: Reservation }>(`${this.apiUrl}/reservation/${reservationId}`)
      .pipe(map(response => response.data));
  }

  getReservationsByUserId(userId: string): Observable<Reservation[]> {
    return this.http.get<{ success: boolean; data: Reservation[] }>(`${this.apiUrl}/user/${userId}`)
      .pipe(map(response => response.data));
  }

  updateReservation(id: string, reservation: ReservationUpdateDto): Observable<Reservation> {
    return this.http.put<{ success: boolean; data: Reservation }>(`${this.apiUrl}/${id}`, reservation)
      .pipe(map(response => response.data));
  }

  cancelReservation(id: string): Observable<Reservation> {
    return this.http.post<{ success: boolean; data: Reservation }>(`${this.apiUrl}/${id}/cancel`, {})
      .pipe(map(response => response.data));
  }

  fulfillReservation(id: string): Observable<Reservation> {
    return this.http.post<{ success: boolean; data: Reservation }>(`${this.apiUrl}/${id}/fulfill`, {})
      .pipe(map(response => response.data));
  }



  deleteReservation(id: string): Observable<void> {
    return this.http.delete<{ success: boolean }>(`${this.apiUrl}/${id}`)
      .pipe(map(() => undefined));
  }
}
