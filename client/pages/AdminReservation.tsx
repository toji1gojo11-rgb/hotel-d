import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { useFirebase } from '../contexts/FirebaseContext';
import { adminLogin, adminLogout, isAuthorizedAdmin } from '../lib/auth';
import { getContactSubmissions, updateContactStatus, ContactSubmission } from '../lib/firebaseUtils';

export default function AdminReservation() {
  const { user, loading } = useFirebase();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [selectedContact, setSelectedContact] = useState<ContactSubmission | null>(null);

  // Check authentication status
  useEffect(() => {
    if (!loading) {
      setIsAuthenticated(isAuthorizedAdmin(user));
    }
  }, [user, loading]);

  // Load contact messages when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadContactMessages();
    }
  }, [isAuthenticated]);

  const loadContactMessages = async () => {
    setContactsLoading(true);
    try {
      const contactMessages = await getContactSubmissions();
      setContacts(contactMessages);
    } catch (error) {
      console.error('Error loading contact messages:', error);
    } finally {
      setContactsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    const result = await adminLogin(loginForm.email, loginForm.password);
    
    if (result.success) {
      setLoginForm({ email: '', password: '' });
    } else {
      setLoginError(result.error || 'Login failed');
    }
    
    setLoginLoading(false);
  };

  const handleLogout = async () => {
    await adminLogout();
  };

  const handleStatusUpdate = async (contactId: string, newStatus: ContactSubmission['status']) => {
    try {
      await updateContactStatus(contactId, newStatus);
      await loadContactMessages(); // Reload to show updated status
    } catch (error) {
      console.error('Error updating contact status:', error);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: ContactSubmission['status']) => {
    const styles = {
      new: 'bg-red-100 text-red-800 border-red-200',
      read: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      replied: 'bg-green-100 text-green-800 border-green-200'
    };

    const labels = {
      new: 'Nouveau',
      read: 'Lu',
      replied: 'Répondu'
    };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status || 'new']}`}>
        {labels[status || 'new']}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-hotel-cream flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#A3855F]"></div>
          <p className="mt-4 text-hotel-dark">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-hotel-cream flex items-center justify-center">
        <div className="max-w-md w-full space-y-8 p-8">
          <div className="text-center">
            <img
              src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/logo-main-2-7d1ee4?format=webp&width=800"
              alt="Downtown Hotel"
              className="h-16 w-auto mx-auto mb-8"
            />
            <h2 className="text-3xl font-bold text-hotel-dark" style={{fontFamily: 'Noto Serif HK, serif'}}>
              Accès Administration
            </h2>
            <p className="mt-2 text-gray-600">
              Réservé au personnel autorisé
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-hotel-dark">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#A3855F] focus:border-[#A3855F]"
                  placeholder="reservation@hotel-downtown.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-hotel-dark">
                  Mot de passe
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#A3855F] focus:border-[#A3855F]"
                />
              </div>
            </div>

            {loginError && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#A3855F] hover:bg-[#8f7251] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#A3855F] disabled:opacity-50"
            >
              {loginLoading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-hotel-cream">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <img
                src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/logo-main-2-7d1ee4?format=webp&width=800"
                alt="Downtown Hotel"
                className="h-10 w-auto mr-4"
              />
              <div>
                <h1 className="text-2xl font-bold text-hotel-dark" style={{fontFamily: 'Noto Serif HK, serif'}}>
                  Administration - Réservations
                </h1>
                <p className="text-sm text-gray-600">
                  Connecté en tant que: {user?.email}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-white bg-gray-600 hover:bg-gray-700 rounded-md"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-hotel-dark mb-4">
            Messages de Contact
          </h2>
          
          {contactsLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#A3855F]"></div>
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucun message de contact pour le moment.
            </div>
          ) : (
            <div className="space-y-4">
              {contacts.map((contact) => (
                <div key={contact.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-medium text-hotel-dark">
                          {contact.name}
                        </h3>
                        {getStatusBadge(contact.status)}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p><strong>Email:</strong> {contact.email || 'Non fourni'}</p>
                        <p><strong>Téléphone:</strong> {contact.phone}</p>
                        <p><strong>Date:</strong> {formatDate(contact.timestamp)}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <h4 className="font-medium text-hotel-dark mb-2">Message:</h4>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-md whitespace-pre-wrap">
                      {contact.message}
                    </p>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleStatusUpdate(contact.id!, 'read')}
                      disabled={contact.status === 'read'}
                      className="px-3 py-1 text-sm bg-yellow-500 text-white rounded hover:bg-yellow-600 disabled:opacity-50"
                    >
                      Marquer comme lu
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(contact.id!, 'replied')}
                      disabled={contact.status === 'replied'}
                      className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
                    >
                      Marquer comme répondu
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(contact.id!, 'new')}
                      className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
                    >
                      Marquer comme nouveau
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Refresh Button */}
        <div className="text-center">
          <button
            onClick={loadContactMessages}
            className="px-6 py-2 bg-[#A3855F] text-white rounded-md hover:bg-[#8f7251] transition-colors"
          >
            Actualiser les messages
          </button>
        </div>
      </div>
    </div>
  );
}
