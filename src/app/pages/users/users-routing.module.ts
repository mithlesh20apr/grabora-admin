import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserListComponent } from '../../shared/components/users/pages/list/list.component';
import { AddUserComponent } from '../../shared/components/users/pages/add/add.component';
import { UserDetailComponent } from '../../shared/components/users/pages/detail/detail.component';

const routes: Routes = [
  {
    path: '',
    component: UserListComponent,
    title: 'Users Management | Manage application users'
  },
  {
    path: 'add',
    component: AddUserComponent,
    title: 'Add User | Create a new user'
  },
  {
    path: 'edit/:id',
    component: AddUserComponent,
    title: 'Edit User | Update user information'
  },
  {
    path: ':id',
    component: UserDetailComponent,
    title: 'User Details | View user information'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UsersRoutingModule { }
