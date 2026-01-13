export interface ReservationItem {
  sku: string;
  qty: number;
  unitPrice: number;
}

export type ReservationStatus = 'reserved' | 'fulfilled' | 'released' | 'expired' | 'cancelled';

export interface Reservation {
  _id?: string;
  reservationId: string;
  userId: string;
  items: ReservationItem[];
  status: ReservationStatus;
  expiresAt: Date;
  meta?: {
    notes?: string;
    [key: string]: any;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ReservationCreateDto {
  reservationId: string;
  userId: string;
  items: ReservationItem[];
  expiresAt: Date;
  meta?: {
    notes?: string;
    [key: string]: any;
  };
}

export interface ReservationUpdateDto {
  userId?: string;
  items?: ReservationItem[];
  status?: ReservationStatus;
  expiresAt?: Date;
  meta?: {
    notes?: string;
    [key: string]: any;
  };
}

export interface ReservationFilters {
  userId?: string;
  status?: ReservationStatus;
  expiresAfter?: Date;
  expiresBefore?: Date;
}
