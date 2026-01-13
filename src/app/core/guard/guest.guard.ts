import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

function parseJwt(token: string | null) {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch (e) {
    return null;
  }
}

export const guestGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = sessionStorage.getItem('token') || localStorage.getItem('token');
  if (!token) return true;

  const payload: any = parseJwt(token);
  if (!payload) {
    try { sessionStorage.removeItem('token'); sessionStorage.removeItem('refreshToken'); } catch (e) { }
    return true;
  }

  const exp = (payload?.exp || 0) * 1000;
  if (Date.now() >= exp) {
    try { sessionStorage.removeItem('token'); sessionStorage.removeItem('refreshToken'); } catch (e) { }
    return true;
  }

  // token exists and is valid -> redirect to dashboard
  return router.parseUrl('/dashboard');
};
