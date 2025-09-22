# Admin Setup Guide - Downtown Hotel

## 🔐 Admin Authentication Setup

### 1. Firebase Authentication Configuration

To access the AdminReservation page, you need to set up the admin user in Firebase Authentication.

#### **Admin Credentials:**
- **Email**: `reservation@hotel-downtown.com`
- **Password**: `DowntownHotel@2025`

### 2. Creating Admin User in Firebase Console

1. **Go to Firebase Console**:
   - Visit: https://console.firebase.google.com/project/downtown-hotel
   - Navigate to **Authentication** section

2. **Enable Email/Password Authentication**:
   - Click on **Sign-in method** tab
   - Enable **Email/Password** provider
   - Save the configuration

3. **Add Admin User**:
   - Go to **Users** tab
   - Click **Add user**
   - Enter:
     - **Email**: `reservation@hotel-downtown.com`
     - **Password**: `DowntownHotel@2025`
   - Click **Add user**

4. **Optional: Add Second Admin**:
   - Repeat the process for `direction@hotel-downtown.com`
   - Use the same or different password as needed

### 3. Accessing the Admin Panel

Once the user is created in Firebase Authentication:

1. **Navigate to Admin Page**:
   - URL: `https://yourwebsite.com/admin/reservation`
   - Or locally: `http://localhost:5173/admin/reservation`

2. **Login with Admin Credentials**:
   - Email: `reservation@hotel-downtown.com`
   - Password: `DowntownHotel@2025`

3. **Admin Features Available**:
   - View all contact form submissions
   - Mark messages as read/replied/new
   - Real-time updates from Firestore
   - Secure authentication with Firebase

### 4. Security Features

#### **Access Control**:
- ✅ Only authorized emails can login
- ✅ Firebase Authentication required
- ✅ Firestore security rules enforced
- ✅ Automatic logout on unauthorized access

#### **Authorized Admin Emails**:
```typescript
const ADMIN_EMAILS = [
  'reservation@hotel-downtown.com',
  'direction@hotel-downtown.com'
];
```

#### **Contact Message Permissions**:
- ✅ Admins can read all contact submissions
- ✅ Admins can update message status
- ✅ Public cannot access admin data
- ✅ Real-time synchronization

### 5. Admin Panel Features

#### **Login Screen**:
- Hotel-branded login interface
- Secure authentication
- Error handling for invalid credentials
- Loading states and feedback

#### **Contact Management**:
- **View Messages**: All contact form submissions displayed
- **Status Management**: Mark as New/Read/Replied
- **Real-time Updates**: Changes sync immediately
- **Message Details**: Full contact information and messages
- **Timestamp**: French-formatted dates and times

#### **Message Status System**:
- 🔴 **Nouveau** (New) - Unread message
- 🟡 **Lu** (Read) - Message has been viewed
- 🟢 **Répondu** (Replied) - Response has been sent

### 6. Technical Implementation

#### **Authentication Flow**:
```typescript
// Login with Firebase Authentication
const result = await adminLogin(email, password);

// Check authorization
const isAuthorized = isAuthorizedAdmin(user);

// Load contact messages (admin only)
const contacts = await getContactSubmissions();
```

#### **Real-time Data**:
```typescript
// Contact messages update automatically
const { data: contacts, loading } = useFirestoreCollection('contact');
```

#### **Status Updates**:
```typescript
// Update message status
await updateContactStatus(contactId, 'replied');
```

### 7. Troubleshooting

#### **Common Issues**:

1. **"User not found" Error**:
   - ✅ Ensure admin user is created in Firebase Authentication
   - ✅ Check email spelling is exact

2. **"Permission denied" Error**:
   - ✅ Verify Firestore security rules are deployed
   - ✅ Confirm user email is in authorized list

3. **"No contact messages" Display**:
   - ✅ Submit a test contact form from website
   - ✅ Check Firestore collection name is 'contact' (singular)
   - ✅ Verify user has admin permissions

#### **Firebase Console Links**:
- **Authentication**: https://console.firebase.google.com/project/downtown-hotel/authentication
- **Firestore**: https://console.firebase.google.com/project/downtown-hotel/firestore
- **Security Rules**: https://console.firebase.google.com/project/downtown-hotel/firestore/rules

### 8. Production Deployment

#### **Environment Variables** (Optional):
For additional security, you can use environment variables:

```bash
# .env
VITE_ADMIN_EMAIL=reservation@hotel-downtown.com
VITE_ADMIN_PASSWORD=DowntownHotel@2025
```

#### **Security Best Practices**:
- ✅ Use strong passwords
- ✅ Enable 2FA in Firebase project settings
- ✅ Monitor authentication logs
- ✅ Regular security audits
- ✅ Keep Firebase SDK updated

---

## 🚀 Quick Start

1. **Create admin user in Firebase Console**
2. **Navigate to**: `/admin/reservation`
3. **Login with**: `reservation@hotel-downtown.com` / `DowntownHotel@2025`
4. **Manage contact messages** from the dashboard

**🏨 Your admin panel is ready for production use!**
