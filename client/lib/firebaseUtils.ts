import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';

// Contact form submissions
export interface ContactSubmission {
  id?: string;
  name: string;
  email?: string;
  phone: string;
  message: string;
  timestamp: Timestamp;
  status?: 'new' | 'read' | 'replied';
}

// Save contact form submission to Firestore
export const saveContactSubmission = async (formData: Omit<ContactSubmission, 'id' | 'timestamp'>) => {
  try {
    const docRef = await addDoc(collection(db, 'contact'), {
      ...formData,
      timestamp: Timestamp.now(),
      status: 'new'
    });
    console.log('Contact submission saved with ID: ', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error saving contact submission: ', error);
    throw error;
  }
};

// Get all contact submissions (Admin only - requires authentication)
export const getContactSubmissions = async () => {
  try {
    const q = query(
      collection(db, 'contact'),
      orderBy('timestamp', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const contacts: ContactSubmission[] = [];

    querySnapshot.forEach((doc) => {
      contacts.push({
        id: doc.id,
        ...doc.data()
      } as ContactSubmission);
    });

    return contacts;
  } catch (error) {
    console.error('Error getting contact submissions: ', error);
    throw error;
  }
};

// Update contact submission status (Admin only - requires authentication)
export const updateContactStatus = async (contactId: string, status: ContactSubmission['status']) => {
  try {
    const contactRef = doc(db, 'contact', contactId);
    await updateDoc(contactRef, { status });
    console.log('Contact status updated');
  } catch (error) {
    console.error('Error updating contact status: ', error);
    throw error;
  }
};

// Reservation data structure (for future use)
export interface Reservation {
  id?: string;
  guestName: string;
  email: string;
  phone: string;
  checkIn: Timestamp;
  checkOut: Timestamp;
  adults: number;
  children: number;
  roomType?: string;
  specialRequests?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  timestamp: Timestamp;
}

// Save reservation
export const saveReservation = async (reservationData: Omit<Reservation, 'id' | 'timestamp'>) => {
  try {
    const docRef = await addDoc(collection(db, 'reservations'), {
      ...reservationData,
      timestamp: Timestamp.now()
    });
    console.log('Reservation saved with ID: ', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error saving reservation: ', error);
    throw error;
  }
};

// Get reservations by date range
export const getReservationsByDateRange = async (startDate: Date, endDate: Date) => {
  try {
    const q = query(
      collection(db, 'reservations'),
      where('checkIn', '>=', Timestamp.fromDate(startDate)),
      where('checkIn', '<=', Timestamp.fromDate(endDate)),
      orderBy('checkIn', 'asc')
    );
    
    const querySnapshot = await getDocs(q);
    const reservations: Reservation[] = [];
    
    querySnapshot.forEach((doc) => {
      reservations.push({
        id: doc.id,
        ...doc.data()
      } as Reservation);
    });
    
    return reservations;
  } catch (error) {
    console.error('Error getting reservations: ', error);
    throw error;
  }
};

// Analytics functions
export const logPageView = (pageName: string) => {
  // This can be used with Firebase Analytics
  console.log(`Page view: ${pageName}`);
};

export const logEvent = (eventName: string, parameters?: Record<string, any>) => {
  // This can be used with Firebase Analytics
  console.log(`Event: ${eventName}`, parameters);
};
