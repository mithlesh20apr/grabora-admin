import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListComponentReservation } from '../../shared/components/reservation/pages/list/list.component';
import { AddComponentReservation } from '../../shared/components/reservation/pages/add/add.component';
import { DetailComponentReservation } from '../../shared/components/reservation/pages/detail/detail.component';

const routes: Routes = [
  {
    path: '',
    component: ListComponentReservation,
    title: 'Reservations List | Manage inventory reservations.'
  },
  {
    path: 'add',
    component: AddComponentReservation,
    title: 'Add Reservation | Create a new reservation.'
  },
  {
    path: 'detail/:id',
    component: DetailComponentReservation,
    title: 'Reservation Details | View and manage reservation.'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReservationRoutingModule { }
