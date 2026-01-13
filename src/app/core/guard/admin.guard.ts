import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from "ngx-toastr";
function parseJwt(token: string | null) {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch (e) {
    return null;
  }
}

export const adminGuard: CanActivateFn = (route, state) => {
  const toastr = inject(ToastrService);
  const router = inject(Router);
  const returnUrl = state.url;

  const token = sessionStorage.getItem('token') || localStorage.getItem('token');
  if (!token) {
    return router.parseUrl(`/signin?returnUrl=${encodeURIComponent(returnUrl)}`);
  }

  const payload: any = parseJwt(token);
  const role = payload?.role ?? payload?.roles ?? null;
  const isAdmin = role ? (Array.isArray(role) ? role.includes('admin') : role === 'admin') : false;

  if (isAdmin) {
    // admin allowed
    return true;
  }

  // not admin -> block access, show message and redirect
  try { toastr.error('Access denied. Admins only.', 'Unauthorized'); } catch (e) { /* ignore */ }
  return router.parseUrl('/dashboard');
};
