import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListComponentCoupon } from '../../shared/components/coupon/pages/list/list.component';
import { AddComponentCoupon } from '../../shared/components/coupon/pages/add/add.component';
import { DetailComponentCoupon } from '../../shared/components/coupon/pages/detail/detail.component';

const routes: Routes = [
  {
    path: '',
    component: ListComponentCoupon
  },
  {
    path: 'add',
    component: AddComponentCoupon
  },
  {
    path: 'detail/:code',
    component: DetailComponentCoupon
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CouponRoutingModule {}
