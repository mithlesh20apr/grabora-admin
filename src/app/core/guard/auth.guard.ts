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

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const returnUrl = state.url;

  const token = sessionStorage.getItem('token') || localStorage.getItem('token');
  if (!token) {
    return router.parseUrl(`/signin?returnUrl=${encodeURIComponent(returnUrl)}`);
  }

  const payload: any = parseJwt(token);
  if (!payload) {
    try { sessionStorage.removeItem('token'); sessionStorage.removeItem('refreshToken'); } catch (e) { }
    return router.parseUrl(`/signin?returnUrl=${encodeURIComponent(returnUrl)}`);
  }

  const exp = (payload?.exp || 0) * 1000;
  if (Date.now() >= exp) {
    try { sessionStorage.removeItem('token'); sessionStorage.removeItem('refreshToken'); } catch (e) { }
    return router.parseUrl(`/signin?returnUrl=${encodeURIComponent(returnUrl)}`);
  }

  // Role based check (optional). Define roles on the route data e.g. { data: { roles: ['admin'] } }
  const requiredRoles = (route.data && (route.data as any)['roles']) as string[] | undefined;
  if (requiredRoles && requiredRoles.length > 0) {
    // Try to get role from token payload or from stored user
    let userRole: string | string[] | null = payload?.role ?? payload?.roles ?? null;
    if (!userRole) {
      const userJson = sessionStorage.getItem('user') || localStorage.getItem('user');
      if (userJson) {
        try { const u = JSON.parse(userJson); userRole = u?.role ?? u?.roles ?? null; } catch (e) { }
      }
    }

    if (!userRole) {
      return router.parseUrl(`/signin?returnUrl=${encodeURIComponent(returnUrl)}`);
    }

    const allowed = Array.isArray(userRole)
      ? requiredRoles.some(r => (userRole as string[]).includes(r))
      : requiredRoles.includes(userRole as string);

    if (!allowed) {
      // Not authorized — redirect to home or a dedicated forbidden page if you have one
      return router.parseUrl('/');
    }
  }

  return true;
};
