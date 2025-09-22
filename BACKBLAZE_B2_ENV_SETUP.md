# Backblaze B2 Environment Variables Setup

## Overview

This document explains how to set up environment variables for secure Backblaze B2 integration. The sensitive credentials are now stored server-side for security.

## Required Environment Variables

Add these environment variables to your server environment:

```bash
# Backblaze B2 Configuration
B2_KEY_ID=your_backblaze_key_id
B2_APP_KEY=your_backblaze_application_key
B2_BUCKET_NAME=your_bucket_name
B2_BUCKET_ID=your_bucket_id
B2_ENDPOINT=s3.eu-central-003.backblazeb2.com
B2_REGION=eu-central-003
```

## Current Values (for reference - keep these secure!)

```bash
B2_KEY_ID=00331594bd61d250000000001
B2_APP_KEY=K003S9jb7jCJxz/gqfZAC/NVnc1SNrM
B2_BUCKET_NAME=hotel-gallery
B2_BUCKET_ID=f301052984dbdd96918d0215
B2_ENDPOINT=s3.eu-central-003.backblazeb2.com
B2_REGION=eu-central-003
```

## Setting Environment Variables

### For Local Development

1. Create a `.env` file in your project root:
   ```bash
   # .env
   B2_KEY_ID=00331594bd61d250000000001
   B2_APP_KEY=K003S9jb7jCJxz/gqfZAC/NVnc1SNrM
   B2_BUCKET_NAME=hotel-gallery
   B2_BUCKET_ID=f301052984dbdd96918d0215
   B2_ENDPOINT=s3.eu-central-003.backblazeb2.com
   B2_REGION=eu-central-003
   ```

2. Make sure `.env` is in your `.gitignore` file to prevent committing secrets.

### For Production (Netlify)

1. Go to your Netlify site dashboard
2. Navigate to **Site settings** → **Environment variables**
3. Add each environment variable:
   - `B2_KEY_ID`: `00331594bd61d250000000001`
   - `B2_APP_KEY`: `K003S9jb7jCJxz/gqfZAC/NVnc1SNrM`
   - `B2_BUCKET_NAME`: `hotel-gallery`
   - `B2_BUCKET_ID`: `f301052984dbdd96918d0215`
   - `B2_ENDPOINT`: `s3.eu-central-003.backblazeb2.com`
   - `B2_REGION`: `eu-central-003`

### For Production (Other Platforms)

- **Vercel**: Add environment variables in the Vercel dashboard under **Settings** → **Environment Variables**
- **Heroku**: Use `heroku config:set B2_KEY_ID=your_value`
- **Docker**: Pass environment variables with `-e` flag or in docker-compose.yml
- **AWS**: Use Systems Manager Parameter Store or Secrets Manager

## CORS Configuration

⚠️ **Important**: You must configure CORS in your Backblaze B2 bucket for browser uploads to work.

1. Log into your Backblaze B2 console
2. Go to **Buckets** → Select your bucket (`hotel-gallery`)
3. Navigate to **CORS Rules**
4. Add the following CORS configuration:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedOperations": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
    "AllowedOrigins": [
      "http://localhost:5173",
      "https://your-production-domain.com",
      "https://your-netlify-site.netlify.app"
    ]
  }
]
```

Replace the domains with your actual development and production URLs.

## Security Improvements

✅ **What's Fixed:**

1. **Credentials Security**: All sensitive credentials moved to server-side environment variables
2. **Native B2 API**: Now using proper Backblaze B2 native API instead of S3 compatibility layer
3. **Correct Upload Flow**: Frontend gets upload URL + auth token from backend, then uploads with POST + Authorization header
4. **Proper URL Format**: Fixed public URL format to `https://download-url/file/bucket/key`
5. **Auth Token Caching**: Backend caches B2 auth tokens for efficiency (23-hour cache)

✅ **API Endpoints Available:**

- `GET /api/b2/upload-url` - Get pre-signed upload URL
- `DELETE /api/b2/delete` - Delete image from B2
- `GET /api/b2/images` - List bucket images
- `GET /api/b2/health` - Check B2 connection health

## Testing

Use the health check button in the AdminDirection page to verify your B2 connection is working correctly.

## Troubleshooting

### Common Issues:

1. **CORS Errors**: Make sure CORS is configured in your B2 bucket
2. **Authentication Errors**: Verify your B2_KEY_ID and B2_APP_KEY are correct
3. **Bucket Not Found**: Check that B2_BUCKET_NAME matches your actual bucket name
4. **Regional Issues**: Ensure B2_ENDPOINT and B2_REGION match your bucket's region

### Debug Steps:

1. Test the B2 health check endpoint: `GET /api/b2/health`
2. Check server logs for detailed error messages
3. Verify environment variables are loaded correctly
4. Test with a simple file upload to isolate the issue

## Migration Notes

If you're migrating from the old direct client-side approach:

1. The frontend `backblazeB2.ts` file now uses backend API calls instead of direct S3 client calls
2. All existing functionality remains the same from the frontend perspective
3. No changes needed to existing gallery management code
4. URLs generated will have the correct format automatically
