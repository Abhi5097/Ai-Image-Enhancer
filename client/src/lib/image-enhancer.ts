export interface ImageEnhancementResult {
  enhancedImageUrl: string;
  originalDimensions: { width: number; height: number };
  enhancedDimensions: { width: number; height: number };
  originalSize: string;
  enhancedSize: string;
}

export interface ProgressCallback {
  (progress: number, status: string): void;
}

export class ImageEnhancer {
  static async enhanceImage(
    file: File,
    progressCallback?: ProgressCallback
  ): Promise<ImageEnhancementResult> {
    try {
      const updateProgress = (progress: number, status: string) => {
        if (progressCallback) {
          progressCallback(progress, status);
        }
      };

      updateProgress(10, 'Loading image for enhancement...');

      // Get original dimensions
      const originalDimensions = await this.getImageDimensions(file);
      
      updateProgress(20, 'Preparing AI enhancement algorithms...');

      // Create canvas for processing
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas context not available');
      }

      // Set canvas size for 2x upscaling
      const upscaleFactor = 2;
      canvas.width = originalDimensions.width * upscaleFactor;
      canvas.height = originalDimensions.height * upscaleFactor;

      updateProgress(30, 'Applying AI upscaling...');

      // Load image
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
      });

      // High-quality upscaling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      updateProgress(40, 'Applying noise reduction...');

      // Get image data for processing
      let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Apply bilateral filter for noise reduction
      imageData.data.set(this.applyBilateralFilter(imageData.data, canvas.width, canvas.height));
      
      updateProgress(55, 'Enhancing details and sharpness...');

      // Apply unsharp mask for sharpening
      imageData.data.set(this.applyUnsharpMask(imageData.data, canvas.width, canvas.height));
      
      updateProgress(70, 'Improving colors and contrast...');

      // Apply color enhancement
      imageData.data.set(this.applyColorEnhancement(imageData.data));
      
      updateProgress(85, 'Applying adaptive contrast...');

      // Apply adaptive contrast enhancement
      imageData.data.set(this.applyAdaptiveContrastEnhancement(imageData.data, canvas.width, canvas.height));
      
      updateProgress(95, 'Finalizing enhanced image...');

      // Apply detail enhancement
      imageData.data.set(this.applyDetailEnhancement(imageData.data, canvas.width, canvas.height));

      // Put processed data back to canvas
      ctx.putImageData(imageData, 0, 0);

      // Convert to blob and create URL
      const enhancedBlob = await new Promise<Blob>((resolve) => {
        canvas.toBlob(resolve!, 'image/png', 1.0);
      });

      const enhancedImageUrl = URL.createObjectURL(enhancedBlob!);
      
      const enhancedDimensions = {
        width: canvas.width,
        height: canvas.height
      };

      updateProgress(100, 'AI enhancement complete!');

      return {
        enhancedImageUrl,
        originalDimensions,
        enhancedDimensions,
        originalSize: this.formatFileSize(file.size),
        enhancedSize: this.formatFileSize(enhancedBlob!.size)
      };
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Failed to enhance image');
    }
  }

  private static async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private static async getImageDimensions(file: File): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  private static async base64ToBlob(base64: string): Promise<Blob> {
    const response = await fetch(base64);
    return response.blob();
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  static async downloadImage(imageUrl: string, filename: string = 'enhanced-image.png') {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      throw new Error('Failed to download image');
    }
  }

  static validateFile(file: File): { isValid: boolean; error?: string } {
    // Check file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return {
        isValid: false,
        error: 'Please upload a valid image file (JPG, PNG, or WebP)'
      };
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return {
        isValid: false,
        error: 'File size must be less than 10MB'
      };
    }

    return { isValid: true };
  }

  // Advanced enhancement algorithms
  private static applyUnsharpMask(data: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length);
    const radius = 1.0;
    const amount = 0.8;
    const threshold = 5;

    // Create gaussian blur
    const blurred = this.gaussianBlur(data, width, height, radius);
    
    // Apply unsharp mask
    for (let i = 0; i < data.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        const original = data[i + c];
        const blur = blurred[i + c];
        const diff = original - blur;
        
        if (Math.abs(diff) > threshold) {
          result[i + c] = Math.min(255, Math.max(0, original + amount * diff));
        } else {
          result[i + c] = original;
        }
      }
      result[i + 3] = data[i + 3]; // Alpha channel
    }
    
    return result;
  }

  private static gaussianBlur(data: Uint8ClampedArray, width: number, height: number, radius: number): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length);
    const kernelSize = Math.ceil(radius * 2) * 2 + 1;
    const kernel = this.createGaussianKernel(kernelSize, radius);
    const half = Math.floor(kernelSize / 2);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let r = 0, g = 0, b = 0, a = 0;
        let totalWeight = 0;

        for (let ky = -half; ky <= half; ky++) {
          for (let kx = -half; kx <= half; kx++) {
            const px = Math.min(width - 1, Math.max(0, x + kx));
            const py = Math.min(height - 1, Math.max(0, y + ky));
            const weight = kernel[ky + half][kx + half];
            const idx = (py * width + px) * 4;

            r += data[idx] * weight;
            g += data[idx + 1] * weight;
            b += data[idx + 2] * weight;
            a += data[idx + 3] * weight;
            totalWeight += weight;
          }
        }

        const idx = (y * width + x) * 4;
        result[idx] = r / totalWeight;
        result[idx + 1] = g / totalWeight;
        result[idx + 2] = b / totalWeight;
        result[idx + 3] = a / totalWeight;
      }
    }

    return result;
  }

  private static createGaussianKernel(size: number, sigma: number): number[][] {
    const kernel = [];
    const half = Math.floor(size / 2);
    let sum = 0;

    for (let y = -half; y <= half; y++) {
      const row = [];
      for (let x = -half; x <= half; x++) {
        const value = Math.exp(-(x * x + y * y) / (2 * sigma * sigma));
        row.push(value);
        sum += value;
      }
      kernel.push(row);
    }

    // Normalize kernel
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        kernel[y][x] /= sum;
      }
    }

    return kernel;
  }

  private static applyBilateralFilter(data: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length);
    const d = 3; // Neighborhood diameter
    const sigmaColor = 50; // Filter sigma in the color space
    const sigmaSpace = 50; // Filter sigma in the coordinate space

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let r = 0, g = 0, b = 0;
        let totalWeight = 0;
        const centerIdx = (y * width + x) * 4;

        for (let dy = -d; dy <= d; dy++) {
          for (let dx = -d; dx <= d; dx++) {
            const ny = Math.min(height - 1, Math.max(0, y + dy));
            const nx = Math.min(width - 1, Math.max(0, x + dx));
            const idx = (ny * width + nx) * 4;

            // Spatial weight
            const spatialWeight = Math.exp(-(dx * dx + dy * dy) / (2 * sigmaSpace * sigmaSpace));
            
            // Color weight
            const colorDiff = Math.sqrt(
              Math.pow(data[centerIdx] - data[idx], 2) +
              Math.pow(data[centerIdx + 1] - data[idx + 1], 2) +
              Math.pow(data[centerIdx + 2] - data[idx + 2], 2)
            );
            const colorWeight = Math.exp(-(colorDiff * colorDiff) / (2 * sigmaColor * sigmaColor));
            
            const weight = spatialWeight * colorWeight;
            
            r += data[idx] * weight;
            g += data[idx + 1] * weight;
            b += data[idx + 2] * weight;
            totalWeight += weight;
          }
        }

        result[centerIdx] = r / totalWeight;
        result[centerIdx + 1] = g / totalWeight;
        result[centerIdx + 2] = b / totalWeight;
        result[centerIdx + 3] = data[centerIdx + 3]; // Alpha
      }
    }

    return result;
  }

  private static applyAdaptiveContrastEnhancement(data: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length);
    const blockSize = 8;
    
    for (let y = 0; y < height; y += blockSize) {
      for (let x = 0; x < width; x += blockSize) {
        // Calculate local statistics
        let sum = 0, count = 0;
        const maxY = Math.min(y + blockSize, height);
        const maxX = Math.min(x + blockSize, width);
        
        for (let by = y; by < maxY; by++) {
          for (let bx = x; bx < maxX; bx++) {
            const idx = (by * width + bx) * 4;
            const luminance = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
            sum += luminance;
            count++;
          }
        }
        
        const avgLuminance = sum / count;
        const contrastFactor = this.calculateContrastFactor(avgLuminance);
        
        // Apply adaptive contrast
        for (let by = y; by < maxY; by++) {
          for (let bx = x; bx < maxX; bx++) {
            const idx = (by * width + bx) * 4;
            
            for (let c = 0; c < 3; c++) {
              const enhanced = (data[idx + c] - 128) * contrastFactor + 128;
              result[idx + c] = Math.min(255, Math.max(0, enhanced));
            }
            result[idx + 3] = data[idx + 3]; // Alpha
          }
        }
      }
    }
    
    return result;
  }

  private static calculateContrastFactor(luminance: number): number {
    // Adaptive contrast based on local luminance - more subtle
    if (luminance < 64) return 1.15; // Dark areas need more contrast
    if (luminance < 128) return 1.08; // Mid-dark areas
    if (luminance < 192) return 1.04; // Mid-bright areas
    return 1.02; // Bright areas need less contrast
  }

  private static applyColorEnhancement(data: Uint8ClampedArray): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length);
    
    for (let i = 0; i < data.length; i += 4) {
      // Convert to HSV for better color manipulation
      const rgb = { r: data[i], g: data[i + 1], b: data[i + 2] };
      const hsv = this.rgbToHsv(rgb);
      
      // Enhance saturation and vibrance - more subtle
      hsv.s = Math.min(1, hsv.s * 1.08); // Increase saturation
      hsv.v = Math.min(1, hsv.v * 1.02); // Slight brightness boost
      
      // Apply selective color enhancement - more natural
      if (hsv.h >= 0.0 && hsv.h <= 0.1) { // Reds
        hsv.s = Math.min(1, hsv.s * 1.04);
      } else if (hsv.h >= 0.3 && hsv.h <= 0.4) { // Greens
        hsv.s = Math.min(1, hsv.s * 1.02);
      } else if (hsv.h >= 0.6 && hsv.h <= 0.7) { // Blues
        hsv.s = Math.min(1, hsv.s * 1.03);
      }
      
      const enhancedRgb = this.hsvToRgb(hsv);
      
      result[i] = enhancedRgb.r;
      result[i + 1] = enhancedRgb.g;
      result[i + 2] = enhancedRgb.b;
      result[i + 3] = data[i + 3]; // Alpha
    }
    
    return result;
  }

  private static rgbToHsv(rgb: { r: number; g: number; b: number }): { h: number; s: number; v: number } {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;
    
    let h = 0;
    const s = max === 0 ? 0 : diff / max;
    const v = max;
    
    if (diff !== 0) {
      switch (max) {
        case r: h = (g - b) / diff + (g < b ? 6 : 0); break;
        case g: h = (b - r) / diff + 2; break;
        case b: h = (r - g) / diff + 4; break;
      }
      h /= 6;
    }
    
    return { h, s, v };
  }

  private static hsvToRgb(hsv: { h: number; s: number; v: number }): { r: number; g: number; b: number } {
    const c = hsv.v * hsv.s;
    const x = c * (1 - Math.abs((hsv.h * 6) % 2 - 1));
    const m = hsv.v - c;
    
    let r = 0, g = 0, b = 0;
    
    if (hsv.h >= 0 && hsv.h < 1/6) {
      r = c; g = x; b = 0;
    } else if (hsv.h >= 1/6 && hsv.h < 2/6) {
      r = x; g = c; b = 0;
    } else if (hsv.h >= 2/6 && hsv.h < 3/6) {
      r = 0; g = c; b = x;
    } else if (hsv.h >= 3/6 && hsv.h < 4/6) {
      r = 0; g = x; b = c;
    } else if (hsv.h >= 4/6 && hsv.h < 5/6) {
      r = x; g = 0; b = c;
    } else if (hsv.h >= 5/6 && hsv.h < 1) {
      r = c; g = 0; b = x;
    }
    
    return {
      r: Math.round((r + m) * 255),
      g: Math.round((g + m) * 255),
      b: Math.round((b + m) * 255)
    };
  }

  private static applyDetailEnhancement(data: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length);
    
    // High-pass filter for detail enhancement
    const kernel = [
      [-1, -1, -1],
      [-1,  9, -1],
      [-1, -1, -1]
    ];
    
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;
        
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          
          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              const pixelIdx = ((y + ky) * width + (x + kx)) * 4;
              sum += data[pixelIdx + c] * kernel[ky + 1][kx + 1];
            }
          }
          
          // Mix original with enhanced detail - more subtle
          const original = data[idx + c];
          const enhanced = sum / 9;
          result[idx + c] = Math.min(255, Math.max(0, original * 0.9 + enhanced * 0.1));
        }
        
        result[idx + 3] = data[idx + 3]; // Alpha
      }
    }
    
    // Copy border pixels
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (y === 0 || y === height - 1 || x === 0 || x === width - 1) {
          const idx = (y * width + x) * 4;
          result[idx] = data[idx];
          result[idx + 1] = data[idx + 1];
          result[idx + 2] = data[idx + 2];
          result[idx + 3] = data[idx + 3];
        }
      }
    }
    
    return result;
  }
}
