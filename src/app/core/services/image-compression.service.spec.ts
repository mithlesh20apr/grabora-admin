import { TestBed } from '@angular/core/testing';
import { ImageCompressionService } from './image-compression.service';

describe('ImageCompressionService', () => {
  let service: ImageCompressionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ImageCompressionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('validateImageFile', () => {
    it('should validate correct image types', () => {
      const file = new File([''], 'test.jpg', { type: 'image/jpeg' });
      const result = service.validateImageFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject invalid file types', () => {
      const file = new File([''], 'test.txt', { type: 'text/plain' });
      const result = service.validateImageFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject files exceeding size limit', () => {
      const largeFile = new File([new ArrayBuffer(11 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });
      const result = service.validateImageFile(largeFile, 10);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('10MB');
    });
  });

  describe('createPreview', () => {
    it('should create a data URL preview from file', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const preview = await service.createPreview(file);
      expect(preview).toBeDefined();
      expect(typeof preview).toBe('string');
    });
  });
});
