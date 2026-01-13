import { createAction ,props} from "@ngrx/store";
import { Category } from "../../core/models/categories.model";

export const loadCategories = createAction(
  "[Categories] Load Categories"
);
export const loadCategoriesSuccess = createAction(
  "[Categories] Load Categories Success", props<{ categories: Category[] }>()
);
export const loadCategoriesFailure = createAction(
  "[Categories] Load Categories Failure", props<{ error: any }>()
);
export const loadCategoryById = createAction(
  "[Categories] Load Category By ID", props<{ id: string }>()
);
export const loadCategoryByIdSuccess = createAction(
  "[Categories] Load Category By ID Success", props<{ category: Category }>()
);
export const loadCategoryByIdFailure = createAction(
  "[Categories] Load Category By ID Failure", props<{ error: any }>()
);

// Create Category Actions
export const createCategory = createAction(
  "[Categories] Create Category", props<{ category: Category }>()
);
export const createCategorySuccess = createAction(
  "[Categories] Create Category Success", props<{ category: Category }>()
);
export const createCategoryFailure = createAction(
  "[Categories] Create Category Failure", props<{ error: any }>()
);
// Update Category Actions
export const updateCategory = createAction(
  "[Categories] Update Category", props<{ category: Category }>()
);
export const updateCategorySuccess = createAction(
  "[Categories] Update Category Success", props<{ category: Category }>()
);
export const updateCategoryFailure = createAction(
  "[Categories] Update Category Failure", props<{ error: any }>()
);
// Delete Category Actions
export const deleteCategory = createAction(
  "[Categories] Delete Category", props<{ id: string }>()
);
export const deleteCategorySuccess = createAction(
  "[Categories] Delete Category Success", props<{ id: string }>()
);
export const deleteCategoryFailure = createAction(
  "[Categories] Delete Category Failure", props<{ error: any }>()
);
