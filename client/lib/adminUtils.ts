import { ContactSubmission } from './firebaseUtils';

// Contact message statistics
export interface ContactStats {
  total: number;
  new: number;
  read: number;
  replied: number;
}

// Calculate contact statistics
export const calculateContactStats = (contacts: ContactSubmission[]): ContactStats => {
  return contacts.reduce(
    (stats, contact) => {
      stats.total++;
      
      switch (contact.status) {
        case 'new':
          stats.new++;
          break;
        case 'read':
          stats.read++;
          break;
        case 'replied':
          stats.replied++;
          break;
        default:
          stats.new++;
      }
      
      return stats;
    },
    { total: 0, new: 0, read: 0, replied: 0 }
  );
};

// Sort contacts by priority (new first, then by date)
export const sortContactsByPriority = (contacts: ContactSubmission[]): ContactSubmission[] => {
  return [...contacts].sort((a, b) => {
    // Priority: new > read > replied
    const statusPriority = { new: 3, read: 2, replied: 1 };
    
    const aPriority = statusPriority[a.status || 'new'];
    const bPriority = statusPriority[b.status || 'new'];
    
    if (aPriority !== bPriority) {
      return bPriority - aPriority;
    }
    
    // If same status, sort by timestamp (newest first)
    const aTime = a.timestamp?.toDate?.() || new Date(a.timestamp);
    const bTime = b.timestamp?.toDate?.() || new Date(b.timestamp);
    
    return bTime.getTime() - aTime.getTime();
  });
};

// Filter contacts by status
export const filterContactsByStatus = (
  contacts: ContactSubmission[], 
  status: ContactSubmission['status']
): ContactSubmission[] => {
  return contacts.filter(contact => contact.status === status);
};

// Format contact timestamp for display
export const formatContactDate = (timestamp: any): string => {
  if (!timestamp) return '';
  
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) {
    return 'À l\'instant';
  } else if (diffInMinutes < 60) {
    return `Il y a ${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''}`;
  } else if (diffInMinutes < 1440) { // Less than 24 hours
    const hours = Math.floor(diffInMinutes / 60);
    return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
  } else {
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
};

// Search contacts by name, email, phone, or message
export const searchContacts = (contacts: ContactSubmission[], searchTerm: string): ContactSubmission[] => {
  if (!searchTerm.trim()) return contacts;
  
  const term = searchTerm.toLowerCase();
  
  return contacts.filter(contact => 
    contact.name.toLowerCase().includes(term) ||
    contact.email?.toLowerCase().includes(term) ||
    contact.phone.includes(term) ||
    contact.message.toLowerCase().includes(term)
  );
};

// Get contacts from specific date range
export const getContactsByDateRange = (
  contacts: ContactSubmission[], 
  startDate: Date, 
  endDate: Date
): ContactSubmission[] => {
  return contacts.filter(contact => {
    const contactDate = contact.timestamp?.toDate?.() || new Date(contact.timestamp);
    return contactDate >= startDate && contactDate <= endDate;
  });
};

// Export contact data to CSV format
export const exportContactsToCSV = (contacts: ContactSubmission[]): string => {
  const headers = ['Date', 'Nom', 'Email', 'Téléphone', 'Message', 'Statut'];
  const csvContent = [
    headers.join(','),
    ...contacts.map(contact => [
      formatContactDate(contact.timestamp),
      `"${contact.name}"`,
      `"${contact.email || ''}"`,
      `"${contact.phone}"`,
      `"${contact.message.replace(/"/g, '""')}"`,
      contact.status || 'new'
    ].join(','))
  ].join('\n');
  
  return csvContent;
};

// Download CSV file
export const downloadContactsCSV = (contacts: ContactSubmission[], filename?: string) => {
  const csv = exportContactsToCSV(contacts);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename || `contacts-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Validate admin permissions
export const validateAdminAccess = (userEmail: string | null): boolean => {
  const adminEmails = ['reservation@hotel-downtown.com', 'direction@hotel-downtown.com'];
  return userEmail ? adminEmails.includes(userEmail) : false;
};
