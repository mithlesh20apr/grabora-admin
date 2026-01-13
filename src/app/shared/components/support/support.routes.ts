import { Routes } from '@angular/router';

export const SUPPORT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component')
      .then(m => m.SupportDashboardComponent),
    title: 'Support Dashboard'
  },
  {
    path: 'tickets',
    loadComponent: () => import('./pages/list/list.component')
      .then(m => m.TicketListComponent),
    title: 'Support Tickets'
  },
  {
    path: 'tickets/:id',
    loadComponent: () => import('./pages/detail/detail.component')
      .then(m => m.TicketDetailComponent),
    title: 'Ticket Details'
  }
];
