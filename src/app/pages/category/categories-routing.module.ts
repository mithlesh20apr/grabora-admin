import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddComponent } from './pages/add/add.component';
import { EditComponent } from './pages/edit/edit.component';
import { ListComponent } from './pages/list/list.component';

const routes: Routes = [
  {
    path: '',
    component: ListComponent,
    title: 'Category List | Manage your categories efficiently.'
  },
  {
    path: 'add',
    component: AddComponent,
    title: 'Add Category | Create a new category.'
  },
  {
    path: 'edit/:id',
    component: EditComponent,
    title: 'Edit Category | Modify existing category details.'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CategoriesRoutingModule {

 }
