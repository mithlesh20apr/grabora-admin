import { Injectable } from '@angular/core';

export interface ImageCompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  maxSizeMB?: number;
}

export interface CompressionResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
}

@Injectable({
  providedIn: 'root'
})
export class ImageCompressionService {
  
  /**
   * Compress a single image file
   * @param file - The image file to compress
   * @param options - Compression options
   * @returns Promise with compressed file
   */
  async compressImage(
    file: File, 
    options: ImageCompressionOptions = {}
  ): Promise<CompressionResult> {
    const {
      maxWidth = 1024,
      maxHeight = 1024,
      quality = 0.85,
      maxSizeMB = 10
    } = options;

    return new Promise((resolve, reject) => {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        reject(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'));
        return;
      }

      // Validate file size
      if (file.size > maxSizeMB * 1024 * 1024) {
        reject(new Error(`File size must be less than ${maxSizeMB}MB`));
        return;
      }

      const originalSize = file.size;
      const reader = new FileReader();

      reader.onload = (e: ProgressEvent<FileReader>) => {
        const img = new Image();
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Calculate new dimensions while maintaining aspect ratio
          if (width > maxWidth || height > maxHeight) {
            if (width > height) {
              height = (height / width) * maxWidth;
              width = maxWidth;
            } else {
              width = (width / height) * maxHeight;
              height = maxHeight;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }
          
          // Draw image on canvas
          ctx.drawImage(img, 0, 0, width, height);
          
          // Determine output format - preserve WebP, PNG, or convert to JPEG
          let outputType = 'image/jpeg';
          let outputQuality = quality;
          
          if (file.type === 'image/webp') {
            outputType = 'image/webp';
          } else if (file.type === 'image/png') {
            // PNG with transparency should stay as PNG, otherwise convert to JPEG
            outputType = 'image/png';
          }
          
          // Convert to blob with compression
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedSize = blob.size;
                
                // If compression made file larger or negligible improvement, use original
                if (compressedSize >= originalSize * 0.95) {
                  resolve({
                    file: file,
                    originalSize,
                    compressedSize: originalSize,
                    compressionRatio: 0
                  });
                  return;
                }
                
                // Preserve original file extension
                const compressedFile = new File([blob], file.name, {
                  type: outputType,
                  lastModified: Date.now()
                });
                
                const compressionRatio = ((originalSize - compressedSize) / originalSize) * 100;
                
                resolve({
                  file: compressedFile,
                  originalSize,
                  compressedSize,
                  compressionRatio
                });
              } else {
                reject(new Error('Canvas to Blob conversion failed'));
              }
            },
            outputType,
            outputQuality
          );
        };
        
        img.onerror = () => reject(new Error('Image loading failed'));
        img.src = e.target?.result as string;
      };
      
      reader.onerror = () => reject(new Error('FileReader error'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Compress multiple image files sequentially
   * @param files - Array of image files to compress
   * @param options - Compression options
   * @param progressCallback - Optional callback for progress updates
   * @returns Promise with array of compressed files
   */
  async compressMultipleImages(
    files: File[],
    options: ImageCompressionOptions = {},
    progressCallback?: (progress: number, index: number, total: number) => void
  ): Promise<CompressionResult[]> {
    const results: CompressionResult[] = [];
    const total = files.length;

    for (let i = 0; i < total; i++) {
      try {
        // Update progress at start of compression
        if (progressCallback) {
          progressCallback(Math.round(((i + 0.5) / total) * 100), i, total);
        }

        const result = await this.compressImage(files[i], options);
        results.push(result);

        // Update progress after compression
        if (progressCallback) {
          progressCallback(Math.round(((i + 1) / total) * 100), i + 1, total);
        }
      } catch (error) {
        // Add original file if compression fails
        results.push({
          file: files[i],
          originalSize: files[i].size,
          compressedSize: files[i].size,
          compressionRatio: 0
        });
      }
    }

    return results;
  }

  /**
   * Create a data URL preview from a file
   * @param file - The image file
   * @returns Promise with data URL string
   */
  createPreview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = () => reject(new Error('FileReader error'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Create multiple previews from files
   * @param files - Array of image files
   * @returns Promise with array of data URL strings
   */
  async createMultiplePreviews(files: File[]): Promise<string[]> {
    const previews: string[] = [];
    for (const file of files) {
      try {
        const preview = await this.createPreview(file);
        previews.push(preview);
      } catch (error) {
        previews.push('');
      }
    }
    return previews;
  }

  /**
   * Validate image file
   * @param file - The file to validate
   * @param maxSizeMB - Maximum file size in MB
   * @returns Validation result with error message if invalid
   */
  validateImageFile(file: File, maxSizeMB: number = 10): { valid: boolean; error?: string } {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    
    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Invalid file type. Please select a valid image file (JPEG, PNG, GIF, or WebP)'
      };
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      return {
        valid: false,
        error: `File size must be less than ${maxSizeMB}MB`
      };
    }

    return { valid: true };
  }
}
