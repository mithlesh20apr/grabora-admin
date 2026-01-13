import { Component, inject, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InputFieldComponent } from './../../form/input/input-field.component';
import { ModalService } from '../../../services/modal.service';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../ui/modal/modal.component';
import { ButtonComponent } from '../../ui/button/button.component';
import { LabelComponent } from '../../form/label/label.component';
import { loadCurrentUserProfile, updateUserProfile, updateUserProfileSuccess, resendVerificationEmail, resendVerificationEmailSuccess } from '../../../../state/auth/auth.actions';
import { selectCurrentUser } from '../../../../state/auth/auth.selectors';
import { User } from '../../../../core/models/user.model';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { FormControl, FormGroup, FormsModule, Validators } from "@angular/forms";
import { ReactiveFormsModule } from "@angular/forms";
import { ToastrService } from 'ngx-toastr';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
@Component({
  selector: 'app-user-meta-card',
  imports: [
    CommonModule,
    ModalComponent,
    InputFieldComponent,
    ButtonComponent,
    LabelComponent,
    FormsModule,
    ReactiveFormsModule
],
  templateUrl: './user-meta-card.component.html',
  styles: ``
})
export class UserMetaCardComponent {
  private store: Store = inject(Store);
  private actions$ = inject(Actions);
  private router = inject(Router);
  user$: Observable<User | null> = this.store.select(selectCurrentUser as any);
  user: User | null = null;
  private destroy$ = new Subject<void>();
  constructor() {}
  userForm!: FormGroup;
  private toastr = inject(ToastrService);
  isOpen = false;
  openModal() { this.isOpen = true; }
  closeModal() { this.isOpen = false; }

  ngOnInit() {
    this.store.dispatch(loadCurrentUserProfile());
    
    // Close modal exactly when update profile succeeds (action-based)
    this.actions$
      .pipe(ofType(updateUserProfileSuccess), takeUntil(this.destroy$))
      .subscribe(() => {
        this.isOpen = false;
      //  try { window.location.reload(); } catch {}
      });

    // Reload page when verification email is resent successfully to show updated status
    this.actions$
      .pipe(ofType(resendVerificationEmailSuccess), takeUntil(this.destroy$))
      .subscribe(() => {
        setTimeout(() => {
          this.toastr.info('Please check your email and verify your account', 'Verification Email Sent');
          window.location.reload();
        }, 1500);
      });
    // Build form first with empty defaults
    this.userForm = new FormGroup({
      username: new FormControl('', Validators.required),
      email: new FormControl('', [Validators.required, Validators.email]),
      phone: new FormControl(''),
      bio: new FormControl(''),
      fullName: new FormControl(''),
      facebook: new FormControl(''),
      x: new FormControl(''),
      linkedin: new FormControl(''),
      instagram: new FormControl(''),
    });

    // Then patch values when user arrives
    this.user$.pipe(takeUntil(this.destroy$)).subscribe(user => {
      this.user = user;
      if (user) {
        this.userForm.patchValue({
          username: user.username || '',
          email: user.email || '',
          phone: user.phone || '',
          bio: user.bio || '',
          fullName: user.fullName || '',
          facebook: user.social?.facebook || '',
          x: user.social?.x || '',
          linkedin: user.social?.linkedin || '',
          instagram: user.social?.instagram || '',
          address: user.address || [],
        });
      }
    });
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

  get defaultAddressCity(): string {
    if (!this.user?.address || this.user.address.length === 0) return '-';
    const defaultAddr = this.user.address.find(a => a.isDefault) || this.user.address[0];
    const city = defaultAddr?.city || '';
    const country = defaultAddr?.country || '';
    if (!city && !country) return '-';
    return [city, country].filter(Boolean).join(', ');
  }

  get isEmailVerified(): boolean {
    return this.user?.isEmailVerified ?? false;
  }

  resendVerification() {
    if (!this.user?.email) {
      this.toastr.error('Email address not found');
      return;
    }
    this.store.dispatch(resendVerificationEmail({ email: this.user.email }));
  }

  handleSave() {
    if (!this.isEmailVerified) {
      this.toastr.warning('Please verify your email before updating profile');
      return;
    }
    // Dispatch updated user profile to store
    const form = this.userForm.value as any;
    const base = this.user || {} as User;
    const payload: User = {
      ...base,
      username: form.username ?? base.username,
      email: form.email ?? base.email,
      phone: form.phone ?? base.phone,
      bio: form.bio ?? base.bio,
      fullName: form.fullName ?? base.fullName,
      social: {
        ...(base.social || {}),
        facebook: form.facebook ?? base.social?.facebook,
        x: form.x ?? base.social?.x,
        linkedin: form.linkedin ?? base.social?.linkedin,
        instagram: form.instagram ?? base.social?.instagram,
      }
    };

    try {
      this.store.dispatch(updateUserProfile({ user: payload }));
    } catch (e) {
      this.toastr.error('Failed to update user profile');
    }
  }
}
