# Admin Direction Setup Guide - Downtown Hotel

## 🖼️ Gallery Management System

### 1. AdminDirection Authentication

#### **Admin Credentials:**
- **Email**: `direction@hotel-downtown.com`
- **Password**: `DowntownHotel@2025`

#### **Access URL:**
- **Local**: `http://localhost:5173/admin/direction`
- **Production**: `https://yourwebsite.com/admin/direction`

### 2. Backblaze B2 Storage Configuration

#### **Storage Credentials:**
- **Key ID**: `31594bd61d25`
- **Key Name**: Master Application Key
- **Application Key**: `003ed7ebb846ee1d22a90621bfedfb4fcf7557cdc0`
- **Bucket ID**: `f301052984dbdd96918d0215`
- **Bucket Name**: `hotel-gallery`
- **S3 Endpoint**: `s3.eu-central-003.backblazeb2.com`
- **Region**: `eu-central-003`

#### **Storage Structure:**
```
hotel-gallery/
├── gallery/
│   ├── 1234567890_image1.jpg
│   ├── 1234567891_image2.png
│   └── 1234567892_image3.webp
└── [other folders as needed]
```

### 3. Firebase Authentication Setup

To access the AdminDirection page, create the admin user in Firebase Authentication:

1. **Go to Firebase Console**: https://console.firebase.google.com/project/downtown-hotel
2. **Navigate to Authentication > Users**
3. **Add user** with:
   - **Email**: `direction@hotel-downtown.com`
   - **Password**: `DowntownHotel@2025`
4. **Enable Email/Password** sign-in method if not already enabled

### 4. Admin Panel Features

#### **Gallery Management:**
- ✅ **Upload Images**: Add new images to gallery with metadata
- ✅ **Categorization**: Organize images by type (Chambres, Restaurant, etc.)
- ✅ **Order Management**: Set display order for images
- ✅ **Status Control**: Activate/deactivate images
- ✅ **Backblaze B2 Integration**: Automatic cloud storage
- ✅ **Firebase Sync**: Real-time database updates

#### **Image Categories:**
- 🏨 **Chambres** - Room photos
- 🍽️ **Restaurant** - Dining area photos
- 🏊 **Installations** - Facility photos (pool, gym, etc.)
- 🌟 **Extérieur** - Exterior and landscape photos
- 🎉 **Événements** - Event and conference photos

### 5. Image Upload Process

#### **Upload Workflow:**
1. **Select Image**: Choose JPG, PNG, or WebP file (max 10MB)
2. **Add Metadata**: Title, description, category, display order
3. **Upload to B2**: Automatic upload to Backblaze B2 storage
4. **Save to Firebase**: Metadata saved to Firestore database
5. **Live Display**: Images appear immediately on website

#### **Technical Process:**
```typescript
// Upload to Backblaze B2
const uploadResult = await uploadImageToB2(file, 'gallery');

// Save metadata to Firebase
await addGalleryItem({
  title: 'Suite Premium',
  description: 'Luxury suite with city view',
  imageUrl: uploadResult.url,
  category: 'rooms',
  order: 1,
  isActive: true
});
```

### 6. Image Display Integration

#### **Where Images Appear:**
1. **Home Page Gallery Section**: First 6 active images (sorted by order)
2. **Gallery Page**: All active images with category filtering
3. **Real-time Updates**: Changes reflect immediately across all pages

#### **Display Features:**
- ✅ **Responsive Design**: Optimized for all devices
- ✅ **Modal Lightbox**: Full-screen image viewing on gallery page
- ✅ **Category Filtering**: Filter by room type, facilities, etc.
- ✅ **Loading States**: Smooth loading indicators
- ✅ **Fallback Images**: Default images if Firebase is empty

### 7. Security & Permissions

#### **Access Control:**
- 🔐 **Direction Only**: Only `direction@hotel-downtown.com` can access
- 🔐 **Firebase Auth**: Secure authentication required
- 🔐 **Firestore Rules**: Server-side permission validation
- 🔐 **Public Images**: Uploaded images are publicly viewable

#### **Image Permissions:**
```javascript
// Firestore Security Rules for Gallery
match /gallery/{doc} {
  allow read: if true; // Public can view images
  allow write: if request.auth != null
               && request.auth.token.email == "direction@hotel-downtown.com";
}
```

### 8. Administration Functions

#### **Image Management:**
- **Activate/Deactivate**: Control image visibility
- **Delete Images**: Remove from both B2 and Firebase
- **Update Metadata**: Edit titles, descriptions, categories
- **Reorder Images**: Change display sequence

#### **Gallery Statistics:**
- Total images count
- Images per category
- Active vs inactive status
- Upload timestamps

### 9. Troubleshooting

#### **Common Issues:**

1. **"Permission denied" Error**:
   - ✅ Verify user is created in Firebase Authentication
   - ✅ Check email is exactly `direction@hotel-downtown.com`
   - ✅ Confirm Firestore security rules are deployed

2. **Upload Fails**:
   - ✅ Check file size (max 10MB)
   - ✅ Verify file type (JPG, PNG, WebP only)
   - ✅ Check Backblaze B2 credentials
   - ✅ Ensure internet connection is stable

3. **Images Not Displaying**:
   - ✅ Check if images are marked as "Active"
   - ✅ Verify Firebase connection
   - ✅ Check browser console for errors
   - ✅ Confirm Backblaze B2 bucket is public

#### **Debug Information:**
- **Browser Console**: Check for JavaScript errors
- **Network Tab**: Monitor upload progress and failures
- **Firebase Console**: View Firestore data and rules
- **Backblaze Console**: Check B2 bucket contents

### 10. Production Deployment

#### **Pre-deployment Checklist:**
- ✅ Firebase Authentication configured
- ✅ Firestore security rules deployed
- ✅ Backblaze B2 bucket configured with public access
- ✅ Admin user created in Firebase
- ✅ Test image upload and display

#### **Environment Variables** (Optional):
```bash
# .env
VITE_B2_KEY_ID=31594bd61d25
VITE_B2_APPLICATION_KEY=003ed7ebb846ee1d22a90621bfedfb4fcf7557cdc0
VITE_B2_BUCKET_NAME=hotel-gallery
VITE_B2_ENDPOINT=s3.eu-central-003.backblazeb2.com
```

### 11. Performance Optimization

#### **Image Optimization:**
- **File Compression**: Recommend optimized images for web
- **Lazy Loading**: Images load as user scrolls
- **CDN Benefits**: Backblaze B2 provides global CDN
- **Caching**: Browser caching for faster load times

#### **Best Practices:**
- 📸 **Image Size**: Recommend 1200x1200px for square gallery
- 📸 **File Format**: WebP preferred, JPG/PNG acceptable
- 📸 **File Size**: Keep under 2MB for optimal performance
- 📸 **Alt Text**: Always provide descriptive titles

---

## 🚀 Quick Start Guide

1. **Setup Firebase User**: Create `direction@hotel-downtown.com` in Firebase Auth
2. **Access Admin Panel**: Navigate to `/admin/direction`
3. **Login**: Use direction credentials
4. **Upload Images**: Add images with metadata
5. **Manage Gallery**: Activate/organize images
6. **View Results**: Check home page and gallery page

**🏨 Your gallery management system is ready for production!**

---

## 📞 Support

For technical issues or questions:
- Check Firebase Console for authentication issues
- Monitor Backblaze B2 Console for storage issues
- Review browser console for JavaScript errors
- Verify Firestore security rules are properly deployed
