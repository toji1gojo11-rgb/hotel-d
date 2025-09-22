import { logEvent } from 'firebase/analytics';
import { analytics } from './firebase';

// Track page views
export const trackPageView = (pageName: string, pageTitle?: string) => {
  if (analytics) {
    logEvent(analytics, 'page_view', {
      page_title: pageTitle || pageName,
      page_location: window.location.href,
      page_path: window.location.pathname
    });
  }
};

// Track contact form submissions
export const trackContactSubmission = (method: 'email' | 'firebase') => {
  if (analytics) {
    logEvent(analytics, 'contact_form_submit', {
      method: method,
      timestamp: new Date().toISOString()
    });
  }
};

// Track room inquiries
export const trackRoomInquiry = (roomType: string) => {
  if (analytics) {
    logEvent(analytics, 'room_inquiry', {
      room_type: roomType,
      timestamp: new Date().toISOString()
    });
  }
};

// Track booking attempts
export const trackBookingAttempt = (checkIn: string, checkOut: string, guests: number) => {
  if (analytics) {
    logEvent(analytics, 'booking_attempt', {
      check_in: checkIn,
      check_out: checkOut,
      guest_count: guests,
      timestamp: new Date().toISOString()
    });
  }
};

// Track gallery views
export const trackGalleryView = (imageCategory?: string) => {
  if (analytics) {
    logEvent(analytics, 'gallery_view', {
      category: imageCategory || 'general',
      timestamp: new Date().toISOString()
    });
  }
};

// Track navigation clicks
export const trackNavigation = (destination: string) => {
  if (analytics) {
    logEvent(analytics, 'navigation_click', {
      destination: destination,
      timestamp: new Date().toISOString()
    });
  }
};
