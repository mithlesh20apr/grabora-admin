import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private isOpenSubject = new BehaviorSubject<boolean>(false);
  private modalsState = new Map<string, BehaviorSubject<boolean>>();

  /** Observable for modal open state (legacy - for single modal) */
  isOpenLegacy$: Observable<boolean> = this.isOpenSubject.asObservable();

  /** Get current value synchronously (legacy - for single modal) */
  get isOpenLegacy(): boolean {
    return this.isOpenSubject.value;
  }

  /** Open the modal (legacy - for single modal) */
  openModal(): void {
    this.isOpenSubject.next(true);
  }

  /** Close the modal (legacy - for single modal) */
  closeModal(): void {
    this.isOpenSubject.next(false);
  }

  /** Toggle the modal (legacy - for single modal) */
  toggleModal(): void {
    this.isOpenSubject.next(!this.isOpenSubject.value);
  }

  /** Open a named modal */
  open(modalId: string): void {
    this.getModalSubject(modalId).next(true);
  }

  /** Close a named modal */
  close(modalId: string): void {
    this.getModalSubject(modalId).next(false);
  }

  /** Check if a named modal is open */
  isOpen(modalId: string): boolean {
    return this.getModalSubject(modalId).value;
  }

  /** Get observable for a named modal */
  isOpen$(modalId: string): Observable<boolean> {
    return this.getModalSubject(modalId).asObservable();
  }

  private getModalSubject(modalId: string): BehaviorSubject<boolean> {
    if (!this.modalsState.has(modalId)) {
      this.modalsState.set(modalId, new BehaviorSubject<boolean>(false));
    }
    return this.modalsState.get(modalId)!;
  }
}