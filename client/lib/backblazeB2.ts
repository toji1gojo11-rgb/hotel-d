// Secure Backblaze B2 client using backend API endpoints
// Uses proper B2 native API with auth tokens and POST uploads

export interface UploadResult {
  success: boolean;
  url?: string;
  key?: string;
  error?: string;
}

export interface B2Image {
  key: string;
  url: string;
  fileId?: string;
  lastModified?: Date;
  size?: number;
}

// Upload image using proper B2 upload flow with auth tokens
// File object is passed directly to fetch - body is only read once
export const uploadImageToB2 = async (
  file: File,
  folder: string = 'gallery'
): Promise<UploadResult> => {
  try {
    console.log('Starting secure B2 upload:', file.name, `(${(file.size / 1024 / 1024).toFixed(2)} MB)`);

    // Step 1: Get upload URL and auth token from backend
    const urlResponse = await fetch(
      `/api/b2/upload-url?fileName=${encodeURIComponent(file.name)}&fileType=${encodeURIComponent(file.type)}&folder=${encodeURIComponent(folder)}`
    );

    if (!urlResponse.ok) {
      const errorData = await urlResponse.json();
      throw new Error(errorData.error || 'Failed to get upload URL');
    }

    const { uploadUrl, authToken, fileName, publicUrl, contentType } = await urlResponse.json();

    console.log('Got upload URL and auth token for:', fileName);

    // Step 2: Upload file to Backblaze using POST with auth token (proper B2 API)
    // IMPORTANT: File object is passed directly as body - no intermediate reading
    // This ensures the file stream is only consumed once
    const uploadResponse = await fetch(uploadUrl, {
      method: 'POST', // B2 uses POST, not PUT
      headers: {
        'Authorization': authToken, // B2 auth token from upload URL
        'X-Bz-File-Name': encodeURIComponent(fileName), // B2 requires this header
        'Content-Type': file.type || 'b2/x-auto', // Use original file MIME type or B2 auto-detect
        'X-Bz-Content-Sha1': 'do_not_verify', // B2 expects exactly "do_not_verify" (not "unverified")
      },
      body: file, // Pass File object directly - raw binary file data
    });

    if (!uploadResponse.ok) {
      // Only read the response text for error handling (not the original file)
      let errorText = 'Unknown error';
      try {
        errorText = await uploadResponse.text();
      } catch (responseError) {
        console.warn('Could not read error response:', responseError);
      }

      console.error('Upload response error:', errorText);
      throw new Error(`Upload failed with status: ${uploadResponse.status} - ${errorText}`);
    }

    // B2 returns JSON with file info on successful upload
    const uploadResult = await uploadResponse.json();
    console.log('Upload successful:', uploadResult);

    return {
      success: true,
      url: publicUrl,
      key: fileName
    };

  } catch (error) {
    console.error('Upload to B2 failed:', error);

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    };
  }
};

// Delete image from Backblaze B2 via backend
export const deleteImageFromB2 = async (key: string): Promise<boolean> => {
  try {
    const response = await fetch('/api/b2/delete', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileName: key }), // Use fileName instead of key
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete image');
    }

    const result = await response.json();
    console.log('Image deleted from B2:', key);
    return result.success;

  } catch (error) {
    console.error('Failed to delete from B2:', error);
    return false;
  }
};

// List images in bucket via backend
export const listB2Images = async (prefix: string = 'gallery/'): Promise<B2Image[]> => {
  try {
    const response = await fetch(`/api/b2/images?prefix=${encodeURIComponent(prefix)}`);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to list images');
    }

    const { images } = await response.json();
    
    return images.map((img: any) => ({
      key: img.key,
      url: img.url,
      fileId: img.fileId,
      lastModified: img.lastModified ? new Date(img.lastModified) : undefined,
      size: img.size
    }));

  } catch (error) {
    console.error('Failed to list B2 images:', error);
    return [];
  }
};

// Check Backblaze B2 connection health via backend
export const checkB2Health = async (): Promise<{
  healthy: boolean;
  message?: string;
  error?: string;
}> => {
  try {
    const response = await fetch('/api/b2/health');
    const data = await response.json();

    if (response.ok) {
      return {
        healthy: true,
        message: data.message
      };
    } else {
      return {
        healthy: false,
        error: data.error || 'Unknown error'
      };
    }

  } catch (error) {
    console.error('B2 health check failed:', error);
    return {
      healthy: false,
      error: error instanceof Error ? error.message : 'Network error'
    };
  }
};

// Validate image file (client-side validation)
export const validateImageFile = (file: File): { valid: boolean; error?: string } => {
  // Check file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Type de fichier non supporté. Utilisez JPG, PNG ou WebP.'
    };
  }

  // Check file size (max 10MB)
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'Fichier trop volumineux. Taille maximale: 10MB.'
    };
  }

  return { valid: true };
};

// Get optimized image URL (with resizing parameters if needed)
export const getOptimizedImageUrl = (
  originalUrl: string,
  width?: number,
  height?: number
): string => {
  // For now, return original URL
  // In the future, you can add image optimization parameters
  return originalUrl;
};

// Legacy function for compatibility - no longer generates signed URLs
// (since all URLs are now public with correct B2 format)
export const generateSignedUrl = async (key: string, expiresIn: number = 3600): Promise<string> => {
  console.warn('generateSignedUrl is deprecated. All images are now public.');
  
  // Return the correct public URL format for Backblaze B2
  return `https://f004.backblazeb2.com/file/hotel-gallery/${key}`;
};
