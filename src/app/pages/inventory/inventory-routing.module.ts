import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListComponentInventory } from '../../shared/components/inventory/pages/list/list.component';
import { AddComponentInventory } from '../../shared/components/inventory/pages/add/add.component';
import { EditComponentInventory } from '../../shared/components/inventory/pages/edit/edit.component';

const routes: Routes = [
  {
    path: '',
    component: ListComponentInventory,
    title: 'Inventory List | Manage your inventory efficiently.'
  },
  {
    path: 'add',
    component: AddComponentInventory,
    title: 'Add Inventory Item | Create a new inventory record.'
  },
  {
    path: 'edit/:sku',
    component: EditComponentInventory,
    title: 'Edit Inventory Item | Modify existing inventory details.'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InventoryRoutingModule { }
