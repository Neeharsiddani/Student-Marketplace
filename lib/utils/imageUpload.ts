import { createClient } from '@/lib/supabase/client';

/**
 * Upload image to Supabase Storage and return public URL
 * Falls back to base64 if storage upload fails (for backward compatibility)
 */
export async function uploadImageToStorage(
  file: File,
  userId: string,
  productId?: string
): Promise<string> {
  const supabase = createClient();
  
  try {
    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 15);
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${timestamp}-${randomStr}.${fileExt}`;
    
    // Path: userId/productId/filename or userId/filename if no productId yet
    const filePath = productId 
      ? `${userId}/${productId}/${fileName}`
      : `${userId}/temp/${fileName}`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      throw uploadError;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(uploadData.path);

    return urlData.publicUrl;
  } catch (error: any) {
    console.error('Error uploading to storage:', error);
    // Fallback to base64 for backward compatibility or if storage fails
    return convertFileToBase64(file);
  }
}

/**
 * Upload multiple images to storage
 */
export async function uploadImagesToStorage(
  files: File[],
  userId: string,
  productId?: string
): Promise<string[]> {
  const uploadPromises = files.map(file => 
    uploadImageToStorage(file, userId, productId)
  );
  return Promise.all(uploadPromises);
}

/**
 * Convert file to base64 (fallback method)
 */
export function convertFileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Compress image before upload
 */
export function compressImage(
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1920,
  quality: number = 0.8
): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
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
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert canvas to blob, then to File
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to compress image'));
              return;
            }
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Delete image from storage
 */
export async function deleteImageFromStorage(imageUrl: string): Promise<void> {
  const supabase = createClient();
  
  try {
    // Extract path from URL
    const url = new URL(imageUrl);
    const pathParts = url.pathname.split('/');
    const bucketIndex = pathParts.findIndex(part => part === 'product-images');
    
    if (bucketIndex === -1) {
      // Not a storage URL, might be base64 - nothing to delete
      return;
    }
    
    const filePath = pathParts.slice(bucketIndex + 1).join('/');
    
    const { error } = await supabase.storage
      .from('product-images')
      .remove([filePath]);

    if (error) {
      console.error('Error deleting image:', error);
      // Don't throw - deletion failure shouldn't block user
    }
  } catch (error) {
    console.error('Error parsing image URL for deletion:', error);
    // Silently fail - might be base64 URL
  }
}

/**
 * Check if URL is a base64 data URL
 */
export function isBase64Url(url: string): boolean {
  return url.startsWith('data:image');
}

/**
 * Move temporary images to permanent product folder
 */
export async function moveTempImagesToProduct(
  imageUrls: string[],
  userId: string,
  productId: string
): Promise<string[]> {
  const supabase = createClient();
  const newUrls: string[] = [];

  for (const url of imageUrls) {
    // Skip base64 URLs
    if (isBase64Url(url)) {
      newUrls.push(url);
      continue;
    }

    try {
      // Extract path from URL
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      const bucketIndex = pathParts.findIndex(part => part === 'product-images');
      
      if (bucketIndex === -1) {
        newUrls.push(url);
        continue;
      }

      const oldPath = pathParts.slice(bucketIndex + 1).join('/');
      
      // New path: userId/productId/filename
      const fileName = oldPath.split('/').pop();
      const newPath = `${userId}/${productId}/${fileName}`;

      // Copy to new location
      const { data: copyData, error: copyError } = await supabase.storage
        .from('product-images')
        .copy(oldPath, newPath);

      if (copyError) {
        console.error('Error moving image:', copyError);
        newUrls.push(url); // Keep old URL if move fails
        continue;
      }

      // Get new public URL
      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(newPath);

      newUrls.push(urlData.publicUrl);

      // Delete old temp file
      await supabase.storage.from('product-images').remove([oldPath]);
    } catch (error) {
      console.error('Error processing image move:', error);
      newUrls.push(url); // Keep original URL on error
    }
  }

  return newUrls;
}


