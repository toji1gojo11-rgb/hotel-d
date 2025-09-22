import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';

// Gallery item structure
export interface GalleryItem {
  id?: string;
  title: string;
  description?: string;
  imageUrl: string;
  category: 'chambers' | 'exterior' | 'parking' | 'reception' | 'interior';
  order: number;
  isActive: boolean;
  uploadedAt: Timestamp;
}

// Room structure  
export interface Room {
  id?: string;
  name: string;
  // type removed from required fields; keep optional for backward compatibility
  type?: 'standard' | 'double-de-luxe' | 'triple' | 'familiale';
  description?: string;
  features?: string[];
  maxGuests: number;
  pricePerNight?: number; // Optional: when absent, use priceNote
  priceNote?: string; // e.g. "Contactez-nous pour plus d'informations"
  images: string[];
  isAvailable: boolean;
  size?: string; // e.g. "25 m²"
  bedType?: string; // e.g. "1 lit double", "2 lits simples"
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ================================
// GALLERY FUNCTIONS (Public read, Admin write)
// ================================

// Get all gallery items (Public access - only active items)
export const getGalleryItems = async () => {
  try {
    const q = query(
      collection(db, 'gallery'),
      orderBy('order', 'asc')
    );
    const querySnapshot = await getDocs(q);
    const items: GalleryItem[] = [];

    querySnapshot.forEach((doc) => {
      items.push({
        id: doc.id,
        ...doc.data()
      } as GalleryItem);
    });

    return items.filter(item => item.isActive);
  } catch (error) {
    console.error('Error getting gallery items: ', error);
    throw error;
  }
};

// Get ALL gallery items for admin (requires authentication - includes inactive items)
export const getAllGalleryItemsAdmin = async () => {
  try {
    console.log('Fetching all gallery items for admin (including inactive)...');

    const q = query(
      collection(db, 'gallery'),
      orderBy('order', 'asc')
    );
    const querySnapshot = await getDocs(q);
    const items: GalleryItem[] = [];

    querySnapshot.forEach((doc) => {
      items.push({
        id: doc.id,
        ...doc.data()
      } as GalleryItem);
    });

    console.log(`Found ${items.length} total gallery items (active + inactive)`);
    return items; // Return ALL items, not just active ones
  } catch (error) {
    console.error('Error getting all gallery items for admin: ', error);
    throw error;
  }
};

// Get gallery items by category (Public access)
export const getGalleryItemsByCategory = async (category: GalleryItem['category']) => {
  try {
    const items = await getGalleryItems();
    return items.filter(item => item.category === category);
  } catch (error) {
    console.error('Error getting gallery items by category: ', error);
    throw error;
  }
};

// Add gallery item (Admin only - requires authentication)
export const addGalleryItem = async (itemData: Omit<GalleryItem, 'id' | 'uploadedAt'>) => {
  let retries = 3;
  let lastError;

  while (retries > 0) {
    try {
      const docRef = await addDoc(collection(db, 'gallery'), {
        ...itemData,
        uploadedAt: Timestamp.now()
      });
      console.log('Gallery item added with ID: ', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error(`Error adding gallery item (${4-retries}/3 attempts): `, error);
      lastError = error;
      retries--;

      if (retries > 0) {
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, (4-retries) * 1000));
      }
    }
  }

  throw lastError;
};

// Update gallery item (Admin only - requires authentication)
export const updateGalleryItem = async (itemId: string, updates: Partial<GalleryItem>) => {
  try {
    const itemRef = doc(db, 'gallery', itemId);
    await updateDoc(itemRef, updates);
    console.log('Gallery item updated');
  } catch (error) {
    console.error('Error updating gallery item: ', error);
    throw error;
  }
};

// Delete gallery item (Admin only - requires authentication)
export const deleteGalleryItem = async (itemId: string) => {
  try {
    const itemRef = doc(db, 'gallery', itemId);
    await deleteDoc(itemRef);
    console.log('Gallery item deleted');
  } catch (error) {
    console.error('Error deleting gallery item: ', error);
    throw error;
  }
};

// ================================
// ROOM FUNCTIONS (Public read, Admin write)
// ================================

// Get all rooms (Public access)
export const getRooms = async () => {
  try {
    const q = query(
      collection(db, 'rooms'),
      orderBy('name', 'asc')
    );
    const querySnapshot = await getDocs(q);
    const rooms: Room[] = [];

    querySnapshot.forEach((doc) => {
      rooms.push({
        id: doc.id,
        ...doc.data()
      } as Room);
    });

    return rooms.filter(room => room.isAvailable);
  } catch (error) {
    console.error('Error getting rooms: ', error);
    throw error;
  }
};

// Get room by ID (Public access)
export const getRoomById = async (roomId: string) => {
  try {
    const roomRef = doc(db, 'rooms', roomId);
    const roomSnap = await getDoc(roomRef);
    
    if (roomSnap.exists()) {
      return {
        id: roomSnap.id,
        ...roomSnap.data()
      } as Room;
    } else {
      throw new Error('Room not found');
    }
  } catch (error) {
    console.error('Error getting room: ', error);
    throw error;
  }
};

// Get rooms by type (Public access)
export const getRoomsByType = async (type: Room['type']) => {
  try {
    const rooms = await getRooms();
    return rooms.filter(room => room.type === type);
  } catch (error) {
    console.error('Error getting rooms by type: ', error);
    throw error;
  }
};

// Add room (Admin only - requires authentication)
export const addRoom = async (roomData: Omit<Room, 'id' | 'createdAt' | 'updatedAt'>) => {
  try {
    const docRef = await addDoc(collection(db, 'rooms'), {
      ...roomData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    console.log('Room added with ID: ', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error adding room: ', error);
    throw error;
  }
};

// Update room (Admin only - requires authentication)
export const updateRoom = async (roomId: string, updates: Partial<Room>) => {
  try {
    const roomRef = doc(db, 'rooms', roomId);
    await updateDoc(roomRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
    console.log('Room updated');
  } catch (error) {
    console.error('Error updating room: ', error);
    throw error;
  }
};

// Delete room (Admin only - requires authentication)
export const deleteRoom = async (roomId: string) => {
  try {
    const roomRef = doc(db, 'rooms', roomId);
    await deleteDoc(roomRef);
    console.log('Room deleted');
  } catch (error) {
    console.error('Error deleting room: ', error);
    throw error;
  }
};
