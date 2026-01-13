import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListComponentOrder } from '../../shared/components/order/pages/list/list.component';
import { AddComponentOrder } from '../../shared/components/order/pages/add/add.component';
import { DetailComponentOrder } from '../../shared/components/order/pages/detail/detail.component';
import { TrackingListComponent } from '../../shared/components/order/pages/tracking/tracking.component';
import { TrackingDetailComponent } from '../../shared/components/order/pages/tracking-detail/tracking-detail.component';

const routes: Routes = [
  {
    path: '',
    component: ListComponentOrder,
  },
  {
    path: 'add',
    component: AddComponentOrder,
  },
  {
    path: 'detail/:id',
    component: DetailComponentOrder,
  },
  {
    path: 'tracking',
    component: TrackingListComponent,
  },
  {
    path: 'tracking/:id',
    component: TrackingDetailComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OrderRoutingModule { }
