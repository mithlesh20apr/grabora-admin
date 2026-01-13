import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('../../shared/components/payment-intent/pages/list/list.component').then(m => m.PaymentIntentListComponent),
    title: 'Payment Intents | Manage all payment transactions'
  },
  {
    path: 'list',
    loadComponent: () => import('../../shared/components/payment-intent/pages/list/list.component').then(m => m.PaymentIntentListComponent),
    title: 'Payment Intents List | View all payments'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PaymentRoutingModule { }
