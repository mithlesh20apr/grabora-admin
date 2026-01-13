import { HttpInterceptorFn } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { logoutUser } from '../../state/auth/auth.actions';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Prefer sessionStorage (per recent change). Fall back to localStorage for backward compatibility.
  const token = sessionStorage.getItem('token') || localStorage.getItem('token');
  if (token) {
    req = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`),
    });
  }

  // Handle authorization failures globally: when backend returns 401/403, clear tokens and dispatch logout
  const store = inject(Store);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: any) => {
      const status = err?.status;
      if (status === 401 || status === 403) {
        try {
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('refreshToken');
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
        } catch (e) {
          // ignore storage errors
        }
        try {
          store.dispatch(logoutUser());
        } catch (e) {
          // ignore dispatch errors
        }
        try {
          router.navigate(['/signin']);
        } catch (e) {
          // ignore navigation errors
        }
      }
      return throwError(() => err);
    })
  );
};
