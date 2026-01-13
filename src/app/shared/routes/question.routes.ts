import { Routes } from '@angular/router';

export const questionRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../components/questions/pages/list/list.component').then(
        (m) => m.QuestionListComponent
      ),
  },
];
