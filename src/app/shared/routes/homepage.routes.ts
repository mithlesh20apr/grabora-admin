import { Routes } from '@angular/router';
import { BannersListComponent } from '../components/homepage/banners/banners-list/banners-list.component';
import { HomeCategoriesComponent } from '../components/homepage/home-categories/home-categories.component';

export const homepageRoutes: Routes = [
  {
    path: '',
    redirectTo: 'banners',
    pathMatch: 'full'
  },
  {
    path: 'banners',
    component: BannersListComponent
  },
  {
    path: 'categories',
    component: HomeCategoriesComponent
  }
];
