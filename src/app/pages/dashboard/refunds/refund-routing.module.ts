import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RefundListComponent } from '../../../shared/components/refund/pages/refund-list/refund-list.component';
import { RefundDetailComponent } from '../../../shared/components/refund/pages/refund-detail/refund-detail.component';
import { CreateRefundComponent } from '../../../shared/components/refund/pages/create-refund/create-refund.component';

const routes: Routes = [
  {
    path: '',
    component: RefundListComponent
  },
  {
    path: 'create',
    component: CreateRefundComponent
  },
  {
    path: ':id',
    component: RefundDetailComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RefundRoutingModule { }
