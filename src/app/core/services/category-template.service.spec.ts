import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CategoryTemplateService } from './category-template.service';
import { CategoryTemplate, TemplateField } from '../models/category-template.model';
import { environment } from '../../../environments/environment';

describe('CategoryTemplateService', () => {
  let service: CategoryTemplateService;
  let httpMock: HttpTestingController;

  const mockTemplate: CategoryTemplate = {
    _id: 'template123',
    categoryId: 'cat123',
    categoryName: 'Electronics',
    requiresBrand: true,
    fields: [
      {
        name: 'ram',
        label: 'RAM Size',
        type: 'select',
        required: true,
        options: ['4GB', '8GB', '16GB', '32GB'],
        isVariant: true
      },
      {
        name: 'storage',
        label: 'Storage',
        type: 'select',
        required: true,
        options: ['128GB', '256GB', '512GB', '1TB'],
        isVariant: true
      },
      {
        name: 'screenSize',
        label: 'Screen Size',
        type: 'number',
        required: false,
        min: 4,
        max: 20,
        step: 0.1,
        helpText: 'Enter screen size in inches'
      },
      {
        name: 'is5G',
        label: '5G Support',
        type: 'boolean',
        required: false,
        defaultValue: false
      }
    ]
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CategoryTemplateService]
    });
    service = TestBed.inject(CategoryTemplateService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    service.clearCache();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTemplateByCategoryId', () => {
    it('should fetch template for a category', () => {
      const categoryId = 'cat123';
      
      service.getTemplateByCategoryId(categoryId).subscribe(template => {
        expect(template).toEqual(mockTemplate);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}category-templates/${categoryId}`);
      expect(req.request.method).toBe('GET');
      req.flush({ data: { template: mockTemplate } });
    });

    it('should return cached template on subsequent calls', () => {
      const categoryId = 'cat123';
      
      // First call - should make HTTP request
      service.getTemplateByCategoryId(categoryId).subscribe();
      const req = httpMock.expectOne(`${environment.apiUrl}category-templates/${categoryId}`);
      req.flush({ data: { template: mockTemplate } });

      // Second call - should use cache
      service.getTemplateByCategoryId(categoryId).subscribe(template => {
        expect(template).toEqual(mockTemplate);
      });
      // No additional HTTP request should be made
      httpMock.expectNone(`${environment.apiUrl}category-templates/${categoryId}`);
    });

    it('should return null for categories without templates', () => {
      const categoryId = 'nonexistent';
      
      service.getTemplateByCategoryId(categoryId).subscribe(template => {
        expect(template).toBeNull();
      });

      const req = httpMock.expectOne(`${environment.apiUrl}category-templates/${categoryId}`);
      req.error(new ErrorEvent('Network error'), { status: 404, statusText: 'Not Found' });
    });
  });

  describe('validateAttributes', () => {
    it('should pass validation for valid attributes', () => {
      const attributes = {
        ram: '8GB',
        storage: '256GB',
        screenSize: 6.1,
        is5G: true
      };

      const result = service.validateAttributes(attributes, mockTemplate, 'Apple');

      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should fail when brand is required but missing', () => {
      const attributes = {
        ram: '8GB',
        storage: '256GB'
      };

      const result = service.validateAttributes(attributes, mockTemplate, '');

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.field === 'brand')).toBe(true);
    });

    it('should fail when required field is missing', () => {
      const attributes = {
        storage: '256GB' // missing required 'ram'
      };

      const result = service.validateAttributes(attributes, mockTemplate, 'Apple');

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.field === 'ram')).toBe(true);
    });

    it('should fail when number is below min', () => {
      const attributes = {
        ram: '8GB',
        storage: '256GB',
        screenSize: 2 // below min of 4
      };

      const result = service.validateAttributes(attributes, mockTemplate, 'Apple');

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.field === 'screenSize')).toBe(true);
    });

    it('should warn for non-standard option values', () => {
      const attributes = {
        ram: '12GB', // not in options list
        storage: '256GB'
      };

      const result = service.validateAttributes(attributes, mockTemplate, 'Apple');

      expect(result.warnings.some(w => w.field === 'ram')).toBe(true);
    });
  });

  describe('getVariantFields', () => {
    it('should return only fields marked as variant', () => {
      const variantFields = service.getVariantFields(mockTemplate);

      expect(variantFields.length).toBe(2);
      expect(variantFields.every(f => f.isVariant === true)).toBe(true);
      expect(variantFields.map(f => f.name)).toContain('ram');
      expect(variantFields.map(f => f.name)).toContain('storage');
    });
  });

  describe('getProductFields', () => {
    it('should return only fields not marked as variant', () => {
      const productFields = service.getProductFields(mockTemplate);

      expect(productFields.length).toBe(2);
      expect(productFields.every(f => f.isVariant !== true)).toBe(true);
      expect(productFields.map(f => f.name)).toContain('screenSize');
      expect(productFields.map(f => f.name)).toContain('is5G');
    });
  });

  describe('cache management', () => {
    it('should clear cache', () => {
      const categoryId = 'cat123';
      
      // First call - cache the result
      service.getTemplateByCategoryId(categoryId).subscribe();
      const req1 = httpMock.expectOne(`${environment.apiUrl}category-templates/${categoryId}`);
      req1.flush({ data: { template: mockTemplate } });

      // Clear cache
      service.clearCache();

      // Next call should make new HTTP request
      service.getTemplateByCategoryId(categoryId).subscribe();
      const req2 = httpMock.expectOne(`${environment.apiUrl}category-templates/${categoryId}`);
      req2.flush({ data: { template: mockTemplate } });
    });

    it('should remove specific template from cache', () => {
      const categoryId = 'cat123';
      
      // First call - cache the result
      service.getTemplateByCategoryId(categoryId).subscribe();
      const req1 = httpMock.expectOne(`${environment.apiUrl}category-templates/${categoryId}`);
      req1.flush({ data: { template: mockTemplate } });

      // Remove from cache
      service.removeFromCache(categoryId);

      // Next call should make new HTTP request
      service.getTemplateByCategoryId(categoryId).subscribe();
      const req2 = httpMock.expectOne(`${environment.apiUrl}category-templates/${categoryId}`);
      req2.flush({ data: { template: mockTemplate } });
    });
  });
});
