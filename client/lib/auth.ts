import { 
  signInWithEmailAndPassword, 
  signOut, 
  User,
  AuthError 
} from 'firebase/auth';
import { auth } from './firebase';

// Admin credentials and authorized emails
const ADMIN_EMAILS = [
  'reservation@hotel-downtown.com',
  'direction@hotel-downtown.com'
];

// Check if user is authorized admin
export const isAuthorizedAdmin = (user: User | null): boolean => {
  if (!user || !user.email) return false;
  return ADMIN_EMAILS.includes(user.email);
};

// Admin login function
export const adminLogin = async (email: string, password: string) => {
  try {
    // Validate email is authorized
    if (!ADMIN_EMAILS.includes(email)) {
      throw new Error('Unauthorized admin email');
    }

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    console.log('Admin logged in successfully:', user.email);
    return { success: true, user };
  } catch (error) {
    console.error('Admin login error:', error);
    
    const authError = error as AuthError;
    let errorMessage = 'Login failed';
    
    switch (authError.code) {
      case 'auth/user-not-found':
        errorMessage = 'Admin account not found';
        break;
      case 'auth/wrong-password':
        errorMessage = 'Invalid password';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email format';
        break;
      case 'auth/too-many-requests':
        errorMessage = 'Too many failed attempts. Please try again later';
        break;
      default:
        errorMessage = authError.message || 'Authentication failed';
    }
    
    return { success: false, error: errorMessage };
  }
};

// Admin logout function
export const adminLogout = async () => {
  try {
    await signOut(auth);
    console.log('Admin logged out successfully');
    return { success: true };
  } catch (error) {
    console.error('Admin logout error:', error);
    return { success: false, error: 'Logout failed' };
  }
};

// Get current admin user
export const getCurrentAdmin = (): User | null => {
  const user = auth.currentUser;
  return isAuthorizedAdmin(user) ? user : null;
};
