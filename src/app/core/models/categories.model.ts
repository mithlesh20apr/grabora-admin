export type CategoryStatus = 'active' | 'inactive';

export interface Category {
	_id?: string;
	id?: string;
	name: string;
	slug: string;
	parentId?: string | null;
	imageUrl?: string;
	status?: CategoryStatus; // backend defaults to 'active'
	meta?: Record<string, any>;
	createdAt?: string;
	updatedAt?: string;
}

// DTOs for API payloads
export interface CategoryCreateDto {
	name: string;
	slug: string;
	parentId?: string | null;
	imageUrl?: string;
	status?: CategoryStatus;
	meta?: Record<string, any>;
}

export interface CategoryUpdateDto {
	name?: string;
	slug?: string;
	parentId?: string | null;
	imageUrl?: string;
	status?: CategoryStatus;
	meta?: Record<string, any>;
}

