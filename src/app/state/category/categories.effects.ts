import { Injectable, inject } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { CategoriesService } from "../../core/services/categories.service";
import * as CategoriesActions from "./categories.actions";
import { EMPTY, of } from "rxjs";
import { mergeMap, map, catchError, tap, switchMap } from "rxjs/operators";
import { Category } from "../../core/models/categories.model";
import { ToastrService } from "ngx-toastr";
import { Router } from "@angular/router";

@Injectable()
export class CategoriesEffects {
   private toastr = inject(ToastrService);
   private router = inject(Router);
   private actions$ = inject(Actions);
   private categoriesService = inject(CategoriesService);
   // Load all categories from API
loadCategories$ = createEffect(() =>
  this.actions$.pipe(
    ofType(CategoriesActions.loadCategories),
    switchMap(() =>
      this.categoriesService.getAllCategories().pipe(
        map((categories: Category[]) => CategoriesActions.loadCategoriesSuccess({ categories })),
        catchError(error => of(CategoriesActions.loadCategoriesFailure({ error })))
      )
    )
  )
);

// Load single category by ID
loadCategoryById$ = createEffect(() =>
  this.actions$.pipe(
    ofType(CategoriesActions.loadCategoryById),
    switchMap(({ id }) =>
      this.categoriesService.getCategoryById(id).pipe(
        map((category: Category) => CategoriesActions.loadCategoryByIdSuccess({ category })),
        catchError(error => of(CategoriesActions.loadCategoryByIdFailure({ error })))
      )
    )
  )
);
  createCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.createCategory),
        mergeMap(({ category }) => {
          return this.categoriesService.createCategory(category as any).pipe(
            map((newCategory: Category) => {
              this.toastr.success("Category created successfully!");
              this.router.navigate(['/dashboard/categories']);
              return CategoriesActions.createCategorySuccess({ category: newCategory });
            }),
            catchError((error) => {
              const errorMessage = error?.error?.message || error?.message || "Failed to create category.";
              this.toastr.error(errorMessage);
              return of(CategoriesActions.createCategoryFailure({ error }));
            })
          );
        })
    )
  );
    updateCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.updateCategory),
        mergeMap(({ category }) => {
          return this.categoriesService.updateCategory(category._id || category.id || '', category as any).pipe(
            map((updatedCategory: Category) => {
              this.toastr.success("Category updated successfully!");
              this.router.navigate(['/dashboard/categories']);
              return CategoriesActions.updateCategorySuccess({ category: updatedCategory });
            }),
            catchError((error) => {
              const errorMessage = error?.error?.message || error?.message || "Failed to update category.";
              this.toastr.error(errorMessage);
              return of(CategoriesActions.updateCategoryFailure({ error }));
            })
          );
        })
    )
  );
    deleteCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.deleteCategory),
        mergeMap(({ id }) =>
        this.categoriesService.deleteCategory(id).pipe(
          map(() => {
            this.toastr.success("Category deleted successfully!");
            return CategoriesActions.deleteCategorySuccess({ id });
          }),
            catchError((error) => {
                const errorMessage = error?.error?.message || error?.message || "Failed to delete category.";
                this.toastr.error(errorMessage);
                return of(CategoriesActions.deleteCategoryFailure({ error }));
            })
        )
      )
    )
  );
}