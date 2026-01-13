import { Action, createReducer, on } from "@ngrx/store";
import { EntityState, EntityAdapter, createEntityAdapter } from "@ngrx/entity";
import { Category } from "../../core/models/categories.model";
import * as CategoriesActions from "./categories.actions";

export interface State extends EntityState<Category> {
    // additional entities state properties
    success: boolean;
    error: any;
}
export const adapter: EntityAdapter<Category> = createEntityAdapter<Category>({
    selectId: (category: Category) => category._id || category.id || ''
});
export const initialState: State = adapter.getInitialState({
    // additional entity state properties
    success: false,
    error: null
});
export const categoriesReducer = createReducer(
    initialState,
    // Load Categories Handlers
    on(CategoriesActions.loadCategories, (state) =>
        ({ ...state, success: false, error: null })
    ),
    on(CategoriesActions.loadCategoriesSuccess, (state, { categories }) =>
        adapter.setAll(categories, { ...state, success: true, error: null })
    ),
    on(CategoriesActions.loadCategoriesFailure, (state, { error }) =>
        ({ ...state, success: false, error })
    ),
    // Load Category By ID Handlers
    on(CategoriesActions.loadCategoryById, (state) =>
        ({ ...state, success: false, error: null })
    ),
    on(CategoriesActions.loadCategoryByIdSuccess, (state, { category }) =>
        adapter.upsertOne(category, { ...state, success: true, error: null })
    ),
    on(CategoriesActions.loadCategoryByIdFailure, (state, { error }) =>
        ({ ...state, success: false, error })
    ),
    // Create Category Handlers
    on(CategoriesActions.createCategory, (state) =>
        ({ ...state, success: false, error: null })
    ),
    on(CategoriesActions.createCategorySuccess, (state, { category }) =>
        adapter.addOne(category, { ...state, success: true, error: null })
    ),
    on(CategoriesActions.createCategoryFailure, (state, { error }) =>
        ({ ...state, success: false, error })
    ),
    // Update Category Handlers
    on(CategoriesActions.updateCategory, (state) =>
        ({ ...state, success: false, error: null })
    ),
    on(CategoriesActions.updateCategorySuccess, (state, { category }) =>
        adapter.upsertOne(category, { ...state, success: true, error: null })
    ),
    on(CategoriesActions.updateCategoryFailure, (state, { error }) =>
        ({ ...state, success: false, error })
    ),
    // Delete Category Handlers
    on(CategoriesActions.deleteCategory, (state) =>
        ({ ...state, success: false, error: null })
    ),
    on(CategoriesActions.deleteCategorySuccess, (state, { id }) =>
        adapter.removeOne(id, { ...state, success: true, error: null })
    ),
    on(CategoriesActions.deleteCategoryFailure, (state, { error }) =>
        ({ ...state, success: false, error })
    )
);  