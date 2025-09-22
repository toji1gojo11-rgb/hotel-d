import { db } from './firebase';

// Simple Firebase connectivity check that doesn't require Firestore read permissions
export const checkFirebaseConnectivity = async (): Promise<{ connected: boolean; error?: string }> => {
  try {
    // Just check if Firebase is properly initialized
    if (!db) {
      throw new Error('Firestore database not initialized');
    }

    // Check if we can access the Firestore instance properties
    if (!db.app) {
      throw new Error('Firebase app not properly configured');
    }

    console.log('✅ Firebase connectivity: OK (instance initialized)');
    return { connected: true };
  } catch (error) {
    console.error('❌ Firebase connectivity: FAILED', error);

    let errorMessage = 'Unknown error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return {
      connected: false,
      error: errorMessage
    };
  }
};

// Check if the error is a network-related issue
export const isNetworkError = (error: any): boolean => {
  if (!error) return false;
  
  const errorMessage = error.message || error.toString();
  const networkErrors = [
    'Failed to fetch',
    'Network request failed',
    'ERR_NETWORK',
    'ERR_INTERNET_DISCONNECTED',
    'offline',
    'No internet connection'
  ];
  
  return networkErrors.some(networkError => 
    errorMessage.toLowerCase().includes(networkError.toLowerCase())
  );
};

// Get user-friendly error message
export const getFirebaseErrorMessage = (error: any): string => {
  if (!error) return 'Erreur inconnue';
  
  const errorMessage = error.message || error.toString();
  
  if (isNetworkError(error)) {
    return 'Problème de connexion internet. Veuillez vérifier votre connexion et réessayer.';
  }
  
  if (errorMessage.includes('permission-denied')) {
    return 'Accès refusé. Vérifiez vos permissions d\'authentification.';
  }
  
  if (errorMessage.includes('unavailable')) {
    return 'Service Firebase temporairement indisponible. Veuillez réessayer dans quelques instants.';
  }
  
  if (errorMessage.includes('deadline-exceeded')) {
    return 'Timeout de la requête. Veuillez réessayer.';
  }
  
  return `Erreur Firebase: ${errorMessage}`;
};
