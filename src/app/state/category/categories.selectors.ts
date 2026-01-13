import { createFeatureSelector, createSelector } from "@ngrx/store";
import * as fromCategories from "./categories.reducer";

// Feature selector
export const selectCategoriesState = createFeatureSelector<fromCategories.State>('categories');

// Entity adapter selectors
export const {
    selectIds,
    selectEntities,
    selectAll,
    selectTotal
} = fromCategories.adapter.getSelectors(selectCategoriesState);

// Alias for selectAll
export const selectAllCategories = selectAll;

// State property selectors
export const selectCategoriesSuccess = createSelector(
    selectCategoriesState,
    (state) => state.success
);

export const selectCategoriesError = createSelector(
    selectCategoriesState,
    (state) => state.error
);

// Derived selectors
export const selectCategoryById = (id: string) => createSelector(
    selectAllCategories,
    (categories) => categories.find(cat => cat._id === id || cat.id === id)
);

export const selectCategoryByName = (name: string) => createSelector(
    selectAllCategories,
    (categories) => categories.find(category => category.name === name)
);

export const selectCategoryListOptions = createSelector(
    selectAllCategories,
    (categories) => categories.map(category => ({
        label: category.name,
        value: category._id || category.id || ''
    }))
);