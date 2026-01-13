import { Routes } from '@angular/router';

export const DELIVERY_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'shipments',
    pathMatch: 'full'
  },
  {
    path: 'shipments',
    loadComponent: () => import('./shipments/list/shipment-list.component').then(m => m.ShipmentListComponent),
    title: 'Shipments - Dashboard'
  },
  {
    path: 'shipments/:orderId',
    loadComponent: () => import('./shipments/detail/shipment-detail.component').then(m => m.ShipmentDetailComponent),
    title: 'Shipment Details - Dashboard'
  },
  {
    path: 'track',
    loadComponent: () => import('./tracking/shipment-tracking.component').then(m => m.ShipmentTrackingComponent),
    title: 'Track Shipment - Dashboard'
  },
  {
    path: 'track/:orderId',
    loadComponent: () => import('./tracking/shipment-tracking.component').then(m => m.ShipmentTrackingComponent),
    title: 'Track Shipment - Dashboard'
  },
  {
    path: 'pincodes',
    loadComponent: () => import('./pincodes/list/pincode-list.component').then(m => m.PincodeListComponent),
    title: 'Pincodes - Dashboard'
  }
];
