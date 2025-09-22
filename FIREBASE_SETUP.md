# Firebase Integration - Downtown Hotel

## 🔥 Firebase Configuration

This project is fully integrated with Firebase and includes the following services:
- **Firestore Database**: Real-time data storage
- **Authentication**: User management (ready for admin login)
- **Storage**: File and image storage
- **Analytics**: User behavior tracking

## 📊 Database Collections

### 1. **contact** Collection
- **Purpose**: Store contact form submissions from website visitors
- **Security**: Public create, admin read/update/delete only
- **Structure**:
  ```typescript
  {
    name: string;
    email?: string;
    phone: string;
    message: string;
    timestamp: Timestamp;
    status: 'new' | 'read' | 'replied';
  }
  ```

### 2. **gallery** Collection  
- **Purpose**: Store hotel gallery images and information
- **Security**: Public read, admin write only
- **Structure**:
  ```typescript
  {
    title: string;
    description?: string;
    imageUrl: string;
    category: 'rooms' | 'restaurant' | 'facilities' | 'exterior' | 'events';
    order: number;
    isActive: boolean;
    uploadedAt: Timestamp;
  }
  ```

### 3. **rooms** Collection
- **Purpose**: Store hotel room information and availability
- **Security**: Public read, admin write only
- **Structure**:
  ```typescript
  {
    name: string;
    type: 'standard' | 'double-de-luxe' | 'triple' | 'familiale';
    description: string;
    features: string[];
    maxGuests: number;
    pricePerNight: number;
    images: string[];
    isAvailable: boolean;
    size: string;
    bedType: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
  }
  ```

### 4. **reservations** Collection (Future use)
- **Purpose**: Store booking requests and reservations
- **Security**: Admin only access
- **Structure**: Ready for implementation

## 🔐 Security Rules

The Firestore security rules implement a role-based access control system:

### Admin Emails
Only these email addresses have admin privileges:
- `direction@hotel-downtown.com`
- `reservation@hotel-downtown.com`

### Access Levels

#### **Public Access (Visitors)**
- ✅ **Read**: `gallery` and `rooms` collections
- ✅ **Create**: `contact` collection (form submissions)
- ❌ **Update/Delete**: No write access to existing data

#### **Admin Access (Authenticated)**
- ✅ **Full Access**: All collections
- ✅ **Read**: All contact form submissions
- ✅ **Write**: Gallery and room management
- ✅ **Manage**: Contact status updates

#### **Default Policy**
- ❌ **Deny All**: Any collection not explicitly allowed

## 🚀 Usage Examples

### Contact Form Integration
```typescript
import { saveContactSubmission } from './lib/firebaseUtils';

// Automatically saves to Firestore when contact form is submitted
const handleSubmit = async () => {
  await saveContactSubmission({
    name: 'John Doe',
    email: 'john@example.com',
    phone: '0123456789',
    message: 'Reservation inquiry...'
  });
};
```

### Gallery Management (Public Read)
```typescript
import { useGalleryItems } from './hooks/useFirestore';
import { getGalleryItemsByCategory } from './lib/hotelCollections';

// Real-time gallery updates
const { data: galleryItems, loading } = useGalleryItems();

// Get room photos only
const roomPhotos = await getGalleryItemsByCategory('rooms');
```

### Room Information (Public Read)
```typescript
import { useRooms } from './hooks/useFirestore';
import { getRoomsByType } from './lib/hotelCollections';

// Get all available rooms
const { data: rooms, loading } = useRooms();

// Get specific room type
const doubleRooms = await getRoomsByType('double-de-luxe');
```

### Admin Functions (Requires Authentication)
```typescript
import { addGalleryItem, updateRoom } from './lib/hotelCollections';

// Add new gallery image (admin only)
await addGalleryItem({
  title: 'Suite Premium',
  imageUrl: 'https://...',
  category: 'rooms',
  order: 1,
  isActive: true
});

// Update room availability (admin only)
await updateRoom('room-id', {
  isAvailable: false,
  pricePerNight: 150
});
```

## 📱 Analytics Tracking

Comprehensive event tracking is implemented:

```typescript
import { trackPageView, trackContactSubmission } from './lib/analytics';

// Track page visits
trackPageView('Contact Page');

// Track form submissions
trackContactSubmission('email');

// Track room inquiries
trackRoomInquiry('double-de-luxe');
```

## 🔧 Environment Setup

### Firebase Configuration
The Firebase config is located in `client/lib/firebase.ts`:
- Project ID: `downtown-hotel`
- All services initialized and ready to use

### Security Rules Deployment
Deploy the security rules to Firebase:
```bash
firebase deploy --only firestore:rules
```

## 🛡️ Security Best Practices

1. **Authentication Required**: Admin functions require Firebase Authentication
2. **Email Verification**: Only specific hotel emails have admin access
3. **Public Safety**: Visitors can only create contact messages, not read others
4. **Data Integrity**: All writes include timestamps and validation
5. **Real-time Updates**: Changes reflect immediately across all clients

## 📝 Next Steps

### Recommended Implementations:
1. **Admin Dashboard**: Create admin login and management interface
2. **Image Upload**: Implement Firebase Storage for gallery management
3. **Booking System**: Activate reservation collection with calendar integration
4. **Email Notifications**: Enhance contact form with real-time admin alerts
5. **Performance Monitoring**: Add Firebase Performance Monitoring

## 🆘 Troubleshooting

### Common Issues:
- **Permission Denied**: Check if user is authenticated with correct email
- **Collection Not Found**: Ensure Firestore database is created in Firebase Console
- **Security Rules**: Verify rules are deployed and match the implementation

### Firebase Console Access:
- **URL**: https://console.firebase.google.com/project/downtown-hotel
- **Database**: Firestore Database section
- **Rules**: Database → Rules tab
- **Authentication**: Authentication section

---

**🏨 Downtown Hotel Firebase Integration Complete!**
All systems ready for production use with enterprise-grade security and real-time capabilities.
