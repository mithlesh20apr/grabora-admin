import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddComponent } from './pages/add/add.component';
import { EditComponent } from './pages/edit/edit.component';
import { ListComponent } from './pages/list/list.component';

const routes: Routes = [
  {
    path: '',
    component: ListComponent,
    title: 'Product List | Manage your products efficiently.'
  },
  {
    path: 'add',
    component: AddComponent,
    title: 'Add Product | Create a new product.'
  },
  {
    path: 'edit/:id',
    component: EditComponent,
    title: 'Edit Product | Modify existing product details.'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductsRoutingModule {

 }
