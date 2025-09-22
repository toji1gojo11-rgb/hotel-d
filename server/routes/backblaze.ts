import { Request, Response } from 'express';

// Backblaze B2 configuration from environment variables
const BACKBLAZE_CONFIG = {
  keyID: process.env.B2_KEY_ID || '00331594bd61d250000000001',
  applicationKey: process.env.B2_APP_KEY || 'K003S9jb7jCJxz/gqfZAC/NVnc1SNrM',
  bucketName: process.env.B2_BUCKET_NAME || 'hotel-gallery',
  bucketId: process.env.B2_BUCKET_ID || 'f301052984dbdd96918d0215'
};

// Cache for auth tokens (in production, use Redis or similar)
let authCache: {
  authToken?: string;
  apiUrl?: string;
  downloadUrl?: string;
  expiresAt?: number;
} = {};

// Authorize with Backblaze B2 and get auth token
async function authorizeAccount(): Promise<{
  authToken: string;
  apiUrl: string;
  downloadUrl: string;
}> {
  // Check if we have a valid cached token
  if (authCache.authToken && authCache.expiresAt && Date.now() < authCache.expiresAt) {
    return {
      authToken: authCache.authToken,
      apiUrl: authCache.apiUrl!,
      downloadUrl: authCache.downloadUrl!
    };
  }

  try {
    const credentials = Buffer.from(`${BACKBLAZE_CONFIG.keyID}:${BACKBLAZE_CONFIG.applicationKey}`).toString('base64');
    
    const response = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${credentials}`
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`B2 authorization failed: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    
    // Cache the auth data (expires in 23 hours, B2 tokens last 24 hours)
    authCache = {
      authToken: data.authorizationToken,
      apiUrl: data.apiUrl,
      downloadUrl: data.downloadUrl,
      expiresAt: Date.now() + (23 * 60 * 60 * 1000) // 23 hours
    };

    return {
      authToken: data.authorizationToken,
      apiUrl: data.apiUrl,
      downloadUrl: data.downloadUrl
    };
  } catch (error) {
    console.error('B2 authorization error:', error);
    throw error;
  }
}

// Get upload URL and auth token for a specific bucket
async function getB2UploadUrl(fileName: string, contentType: string): Promise<{
  uploadUrl: string;
  authToken: string;
  fileId: string;
}> {
  try {
    const { authToken, apiUrl } = await authorizeAccount();

    const response = await fetch(`${apiUrl}/b2api/v2/b2_get_upload_url`, {
      method: 'POST',
      headers: {
        'Authorization': authToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        bucketId: BACKBLAZE_CONFIG.bucketId
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get upload URL: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    
    return {
      uploadUrl: data.uploadUrl,
      authToken: data.authorizationToken,
      fileId: data.fileId || ''
    };
  } catch (error) {
    console.error('Error getting B2 upload URL:', error);
    throw error;
  }
}

// Generate upload URL and auth token for frontend
export const getUploadUrl = async (req: Request, res: Response) => {
  try {
    const { fileName, fileType, folder = 'gallery' } = req.query;

    if (!fileName || !fileType) {
      return res.status(400).json({ 
        error: 'fileName and fileType are required' 
      });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedName = (fileName as string).replace(/[^a-zA-Z0-9.-]/g, '_');
    const finalFileName = `${folder}/${timestamp}_${sanitizedName}`;

    console.log('Getting B2 upload URL for:', finalFileName);

    // Get upload URL from Backblaze B2
    const { uploadUrl, authToken } = await getB2UploadUrl(finalFileName, fileType as string);

    // Generate public URL for the file (after upload)
    const { downloadUrl } = await authorizeAccount();
    const publicUrl = `${downloadUrl}/file/${BACKBLAZE_CONFIG.bucketName}/${finalFileName}`;

    res.json({
      uploadUrl,
      authToken,
      fileName: finalFileName,
      publicUrl,
      contentType: fileType
    });

  } catch (error) {
    console.error('Failed to generate upload URL:', error);
    res.status(500).json({ 
      error: 'Failed to generate upload URL',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Delete file from Backblaze B2
export const deleteImage = async (req: Request, res: Response) => {
  try {
    const { fileName, fileId } = req.body;

    if (!fileName && !fileId) {
      return res.status(400).json({ error: 'fileName or fileId is required' });
    }

    const { authToken, apiUrl } = await authorizeAccount();

    // If we don't have fileId, we need to get file info first
    let actualFileId = fileId;
    
    if (!actualFileId && fileName) {
      // Get file info to get the file ID
      const fileInfoResponse = await fetch(`${apiUrl}/b2api/v2/b2_list_file_names`, {
        method: 'POST',
        headers: {
          'Authorization': authToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bucketId: BACKBLAZE_CONFIG.bucketId,
          startFileName: fileName,
          maxFileCount: 1
        })
      });

      if (fileInfoResponse.ok) {
        const fileInfo = await fileInfoResponse.json();
        if (fileInfo.files && fileInfo.files.length > 0) {
          const file = fileInfo.files.find((f: any) => f.fileName === fileName);
          if (file) {
            actualFileId = file.fileId;
          }
        }
      }
    }

    if (!actualFileId) {
      return res.status(404).json({ error: 'File not found or fileId not provided' });
    }

    // Delete the file
    const deleteResponse = await fetch(`${apiUrl}/b2api/v2/b2_delete_file_version`, {
      method: 'POST',
      headers: {
        'Authorization': authToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fileId: actualFileId,
        fileName: fileName
      })
    });

    if (!deleteResponse.ok) {
      const errorText = await deleteResponse.text();
      throw new Error(`Failed to delete file: ${deleteResponse.status} ${errorText}`);
    }

    console.log('File deleted from B2:', fileName);
    res.json({ success: true, message: 'File deleted successfully' });

  } catch (error) {
    console.error('Failed to delete from B2:', error);
    res.status(500).json({ 
      error: 'Failed to delete file',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// List files in bucket
export const listImages = async (req: Request, res: Response) => {
  try {
    const { prefix = 'gallery/' } = req.query;

    const { authToken, apiUrl, downloadUrl } = await authorizeAccount();

    const response = await fetch(`${apiUrl}/b2api/v2/b2_list_file_names`, {
      method: 'POST',
      headers: {
        'Authorization': authToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        bucketId: BACKBLAZE_CONFIG.bucketId,
        startFileName: prefix,
        maxFileCount: 1000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to list files: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    const images = (data.files || [])
      .filter((file: any) => file.fileName.startsWith(prefix as string))
      .map((file: any) => ({
        key: file.fileName,
        fileId: file.fileId,
        lastModified: new Date(file.uploadTimestamp),
        size: file.contentLength,
        url: `${downloadUrl}/file/${BACKBLAZE_CONFIG.bucketName}/${file.fileName}`
      }));

    res.json({ images });

  } catch (error) {
    console.error('Failed to list B2 images:', error);
    res.status(500).json({ 
      error: 'Failed to list images',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Health check for B2 connection
export const healthCheck = async (req: Request, res: Response) => {
  try {
    // Test connection by authorizing
    const { authToken, apiUrl } = await authorizeAccount();

    // Test bucket access
    const response = await fetch(`${apiUrl}/b2api/v2/b2_list_file_names`, {
      method: 'POST',
      headers: {
        'Authorization': authToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        bucketId: BACKBLAZE_CONFIG.bucketId,
        maxFileCount: 1
      })
    });

    if (!response.ok) {
      throw new Error(`Bucket access failed: ${response.status}`);
    }

    res.json({ 
      status: 'healthy', 
      message: 'Backblaze B2 connection successful',
      bucket: BACKBLAZE_CONFIG.bucketName,
      bucketId: BACKBLAZE_CONFIG.bucketId
    });

  } catch (error) {
    console.error('B2 health check failed:', error);
    res.status(500).json({ 
      status: 'unhealthy', 
      error: 'Backblaze B2 connection failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
