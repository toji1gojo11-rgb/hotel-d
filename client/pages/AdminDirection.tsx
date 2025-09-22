import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { useFirebase } from '../contexts/FirebaseContext';
import { adminLogin, adminLogout, isAuthorizedAdmin } from '../lib/auth';
import {
  getAllGalleryItemsAdmin,
  addGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  GalleryItem,
  addRoom,
  updateRoom,
  getRooms,
  Room
} from '../lib/hotelCollections';
import { uploadImageToB2, validateImageFile, deleteImageFromB2, checkB2Health } from '../lib/backblazeB2';
import { checkFirebaseConnectivity, getFirebaseErrorMessage } from '../lib/firebaseHealthCheck';
import { Timestamp } from 'firebase/firestore';

export default function AdminDirection() {
  const { user, loading } = useFirebase();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  
  // Gallery state
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(false);

  // Rooms state
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'rooms' | 'gallery'>('rooms');
  const [roomForm, setRoomForm] = useState<Partial<Room>>({
    name: '',
    description: '',
    features: [],
    maxGuests: 1,
    pricePerNight: undefined,
    priceNote: "Contactez-nous pour plus d'informations",
    images: [],
    isAvailable: true,
    size: '',
    bedType: ''
  });
  const [roomFiles, setRoomFiles] = useState<File[]>([]);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  
  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  // Rooms form loading states
  const [roomSubmitting, setRoomSubmitting] = useState(false);
  const [replacingImageUrl, setReplacingImageUrl] = useState<string | null>(null);

  // Form state for adding new gallery item
  const [newItem, setNewItem] = useState({
    category: 'chambers' as GalleryItem['category'],
    isActive: true
  });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);

  // Check authentication status (only direction email)
  useEffect(() => {
    if (!loading) {
      const isDirectionAdmin = user?.email === 'direction@hotel-downtown.com';
      setIsAuthenticated(isDirectionAdmin);

      // Load gallery items immediately after authentication is confirmed
      if (isDirectionAdmin && user) {
        // Add a small delay to ensure auth token is properly attached to Firestore
        setTimeout(() => {
          loadGalleryItems();
          loadRooms();
        }, 100);
      }
    }
  }, [user, loading]);

  const loadGalleryItems = async () => {
    // Ensure user is authenticated before making Firestore requests
    if (!user || user.email !== 'direction@hotel-downtown.com') {
      setUploadProgress('❌ Authentification requise pour charger la galerie');
      setTimeout(() => setUploadProgress(''), 3000);
      return;
    }

    setGalleryLoading(true);
    setUploadProgress('Chargement de la galerie...');

    try {
      console.log('Loading gallery items with authenticated user:', user.email);

      // Verify auth token is available
      const authToken = await user.getIdToken();
      console.log('Auth token obtained, making admin Firestore request...');

      // Directly fetch gallery items - if Firestore is down, this will fail appropriately
      const items = await getAllGalleryItemsAdmin();
      setGalleryItems(items.sort((a, b) => a.order - b.order));
      setUploadProgress(`✅ ${items.length} images chargées`);
      setTimeout(() => setUploadProgress(''), 2000);

    } catch (error) {
      console.error('Error loading gallery items:', error);
      const friendlyError = getFirebaseErrorMessage(error);
      setUploadProgress(`❌ Erreur de chargement: ${friendlyError}`);

      // If it's an auth error, suggest re-login
      if (error instanceof Error && error.message.includes('permission')) {
        setUploadProgress('❌ Erreur d\'autorisation - Reconnectez-vous');
      }

      setTimeout(() => setUploadProgress(''), 8000);
    } finally {
      setGalleryLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Only allow direction email
    if (loginForm.email !== 'direction@hotel-downtown.com') {
      setLoginError('Accès réserv�� à la direction uniquement');
      return;
    }
    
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    setSelectedFile(file);
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      alert('Veuillez sélectionner une image');
      return;
    }

    setUploading(true);
    setUploadProgress('Préparation du téléchargement...');

    try {
      // Upload to Backblaze B2
      setUploadProgress('Téléchargement vers Backblaze B2...');
      const uploadResult = await uploadImageToB2(selectedFile, 'gallery');

      if (!uploadResult.success) {
        throw new Error(`Échec du téléchargement B2: ${uploadResult.error || 'Erreur inconnue'}`);
      }

      // Save to Firestore with retry logic
      setUploadProgress('Enregistrement dans la base de données...');
      let galleryItemId;

      try {
        // Generate default title from category and timestamp
        const timestamp = new Date().toLocaleString('fr-FR');
        const categoryLabels: Record<GalleryItem['category'], string> = {
          chambers: 'Chambre',
          exterior: 'Extérieur',
          parking: 'Parking',
          reception: 'Réception',
          interior: 'Intérieur'
        };
        const defaultTitle = `${categoryLabels[newItem.category]} - ${timestamp}`;

        galleryItemId = await addGalleryItem({
          title: defaultTitle,
          description: '', // Empty description by default
          imageUrl: uploadResult.url!,
          category: newItem.category,
          order: galleryItems.length + 1, // Auto-increment order
          isActive: newItem.isActive,
          uploadedAt: Timestamp.now()
        });
      } catch (firebaseError) {
        // If Firebase fails, try to clean up the uploaded image
        console.error('Firebase save failed, attempting to clean up B2 upload...');
        try {
          // Use the key from upload result for cleanup
          if (uploadResult.key) {
            await deleteImageFromB2(uploadResult.key);
          }
        } catch (cleanupError) {
          console.error('Failed to cleanup B2 upload:', cleanupError);
        }
        throw new Error(`Échec de l'enregistrement: ${firebaseError instanceof Error ? firebaseError.message : 'Erreur Firebase'}`);
      }

      // Reset form
      setNewItem({
        category: 'chambers',
        isActive: true
      });
      setSelectedFile(null);

      // Reset file input
      const fileInput = document.getElementById('file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      // Reload gallery
      setUploadProgress('Actualisation de la galerie...');
      await loadGalleryItems();

      setUploadProgress('✅ Image ajoutée avec succès!');
      setTimeout(() => setUploadProgress(''), 3000);

    } catch (error) {
      console.error('Error adding gallery item:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      setUploadProgress(`❌ Erreur: ${errorMessage}`);
      setTimeout(() => setUploadProgress(''), 8000);
    } finally {
      setUploading(false);
    }
  };

  const loadRooms = async () => {
    try {
      setRoomsLoading(true);
      const list = await getRooms();
      setRooms(list);
    } finally {
      setRoomsLoading(false);
    }
  };

  const handleRemoveRoomImage = async (url: string) => {
    if (!editingRoom) return;
    try {
      const updatedImages = (editingRoom.images || []).filter((u) => u !== url);
      await updateRoom(editingRoom.id!, { images: updatedImages });
      // Try to delete from B2 if we can extract a key
      try {
        const match = url.match(/file\/[\w-]+\/(.+)$/);
        if (match && match[1]) {
          await deleteImageFromB2(match[1]);
        }
      } catch (e) {
        console.warn('B2 delete skipped/failed:', e);
      }
      setRoomForm((p) => ({ ...p, images: updatedImages }));
      setEditingRoom({ ...editingRoom, images: updatedImages });
    } catch (e) {
      console.error('Failed to remove image from room:', e);
      alert('Impossible de supprimer cette image pour le moment.');
    }
  };

  const handleReplaceRoomImage = async (oldUrl: string, file: File) => {
    if (!editingRoom) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    setReplacingImageUrl(oldUrl);
    try {
      const upload = await uploadImageToB2(file, 'rooms');
      if (!upload.success || !upload.url) {
        throw new Error(upload.error || 'Échec du téléchargement');
      }

      const updatedImages = (editingRoom.images || []).map((u) => (u === oldUrl ? upload.url! : u));
      await updateRoom(editingRoom.id!, { images: updatedImages });

      // Try to delete old image from B2
      try {
        const match = oldUrl.match(/file\/[\w-]+\/(.+)$/);
        if (match && match[1]) {
          await deleteImageFromB2(match[1]);
        }
      } catch (e) {
        console.warn('B2 delete skipped/failed:', e);
      }

      setRoomForm((p) => ({ ...p, images: updatedImages }));
      setEditingRoom({ ...editingRoom, images: updatedImages });
    } catch (e) {
      console.error('Failed to replace image:', e);
      alert("Impossible de changer cette image pour le moment.");
    } finally {
      setReplacingImageUrl(null);
    }
  };

  const handleDeleteItem = async (item: GalleryItem) => {
    if (!confirm(`��tes-vous sûr de vouloir supprimer "${item.title}" ?`)) {
      return;
    }

    try {
      // Extract filename from URL for B2 deletion
      // B2 URLs are in format: https://download-url/file/bucket-name/path/filename
      const urlParts = item.imageUrl.split('/');
      const fileName = urlParts.slice(-2).join('/'); // Get 'gallery/filename'

      console.log('Deleting B2 file:', fileName);

      // Delete from Backblaze B2
      const deleteSuccess = await deleteImageFromB2(fileName);

      if (!deleteSuccess) {
        console.warn('B2 deletion failed, but continuing with Firestore deletion');
      }

      // Delete from Firestore
      await deleteGalleryItem(item.id!);

      // Reload gallery
      await loadGalleryItems();

    } catch (error) {
      console.error('Error deleting gallery item:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const handleToggleActive = async (item: GalleryItem) => {
    try {
      await updateGalleryItem(item.id!, { isActive: !item.isActive });
      await loadGalleryItems();
    } catch (error) {
      console.error('Error updating gallery item:', error);
    }
  };

  const getCategoryLabel = (category: GalleryItem['category']) => {
    const labels: Record<GalleryItem['category'], string> = {
      chambers: 'Chambres',
      exterior: 'Extérieur',
      parking: 'Parking',
      reception: 'Réception',
      interior: 'Intérieur'
    };
    return labels[category];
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
              Accès Direction
            </h2>
            <p className="mt-2 text-gray-600">
              Gestion de la galerie - Direction uniquement
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-hotel-dark">
                  Email Direction
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#A3855F] focus:border-[#A3855F]"
                  placeholder="direction@hotel-downtown.com"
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
                  Administration - Direction
                </h1>
                <p className="text-sm text-gray-600">
                  Gestion de la galerie d'images et les chambres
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <div className="mb-6 flex justify-between items-center gap-2">
          <button onClick={() => setActiveTab('rooms')} className={`${activeTab==='rooms' ? 'bg-[#A3855F] text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'} px-4 py-2 rounded`}>Gérer les chambres</button>
          <button onClick={() => setActiveTab('gallery')} className={`${activeTab==='gallery' ? 'bg-[#A3855F] text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'} px-4 py-2 rounded`}>Gestion de la galerie d'images</button>
        </div>
        {/* Rooms Management */}
        <div className={`bg-white rounded-lg shadow p-6 ${activeTab !== 'rooms' ? 'hidden' : ''}`}>
          <h2 className="text-xl font-semibold text-hotel-dark mb-4">Gérer les chambres</h2>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!roomForm.name) {
                alert('Nom requis');
                return;
              }
              setRoomSubmitting(true);
              try {
                // Upload images
                const uploaded: string[] = [];
                for (const f of roomFiles.slice(0, 5)) {
                  const res = await uploadImageToB2(f, 'rooms');
                  if (res.success && res.url) uploaded.push(res.url);
                }

                const priceRaw = (roomForm.priceNote || "Contactez-nous pour plus d'informations").trim();
                const numeric = priceRaw.replace(/[^\d]/g, '');
                const parsedPrice = numeric ? Number(numeric) : undefined;

                const payload: Omit<Room, 'id' | 'createdAt' | 'updatedAt'> & Partial<Room> = {
                  name: roomForm.name!,
                  maxGuests: roomForm.maxGuests || 1,
                  images: uploaded.length ? uploaded : (roomForm.images || []),
                  isAvailable: roomForm.isAvailable ?? true,
                };
                if (parsedPrice !== undefined) {
                  (payload as any).pricePerNight = parsedPrice;
                  (payload as any).priceNote = '';
                } else {
                  (payload as any).priceNote = priceRaw;
                  // Explicitly clear any previous numeric price so UI shows the note
                  (payload as any).pricePerNight = null;
                }

                if (editingRoom) {
                  await updateRoom(editingRoom.id!, payload as Partial<Room>);
                } else {
                  await addRoom(payload);
                }

                setRoomForm({ name: '', description: '', features: [], maxGuests: 1, priceNote: "Contactez-nous pour plus d'informations", images: [], isAvailable: true, size: '', bedType: '' });
                setRoomFiles([]);
                setEditingRoom(null);
                await loadRooms();
              } catch (err) {
                console.error('Room save failed', err);
                alert('Erreur lors de la sauvegarde de la chambre.');
              } finally {
                setRoomSubmitting(false);
              }
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nom</label>
                <input value={roomForm.name || ''} onChange={(e)=>setRoomForm(p=>({...p,name:e.target.value}))} className="mt-1 w-full border rounded px-3 py-2" />
              </div>
              <div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Prix ou texte</label>
                <input value={roomForm.priceNote || "Contactez-nous pour plus d'informations"} onChange={(e)=>setRoomForm(p=>({...p,priceNote: e.target.value}))} className="mt-1 w-full border rounded px-3 py-2" placeholder="Ex: 12000 DA ou 'Contactez-nous pour plus d\'informations'" />
                {editingRoom && (roomForm.images?.length ?? 0) > 0 && (
                  <div className="mt-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Images existantes</label>
                    <div className="flex flex-wrap gap-3">
                      {roomForm.images!.map((img, idx) => (
                        <div key={idx} className="relative w-[10.14rem] h-[10.14rem]">
                          <img src={img} alt={`image ${idx+1}`} className="w-full h-full object-cover rounded" />
                          {replacingImageUrl === img && (
                            <div className="absolute inset-0 bg-black/40 rounded flex items-center justify-center">
                              <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            </div>
                          )}
                          <input id={`replace-image-${idx}`} type="file" accept="image/*" className="hidden" onChange={(e)=>{ const f=(e.target as HTMLInputElement).files?.[0]; if(f) handleReplaceRoomImage(img, f); (e.target as HTMLInputElement).value=''; }} />
                          <button type="button" disabled={replacingImageUrl === img || roomSubmitting} onClick={()=>document.getElementById(`replace-image-${idx}`)?.click()} className="absolute top-1 left-1 bg-blue-600 hover:bg-blue-700 text-white text-xs px-2 py-1 rounded disabled:opacity-50 disabled:cursor-not-allowed">Changer</button>
                          <button type="button" disabled={replacingImageUrl === img || roomSubmitting} onClick={()=>handleRemoveRoomImage(img)} className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded disabled:opacity-50 disabled:cursor-not-allowed">Supprimer</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Images (jusqu'à 5)</label>
                <input type="file" accept="image/*" multiple onChange={(e)=>setRoomFiles(Array.from(e.target.files||[]))} disabled={roomSubmitting} className="mt-1 w-full border rounded px-3 py-2 disabled:opacity-50 disabled:cursor-not-allowed" />
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={roomSubmitting} className="bg-[#A3855F] text-white px-4 py-2 rounded hover:bg-[#8f7251] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                {roomSubmitting ? (
                  <>
                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Enregistrement...
                  </>
                ) : (
                  'Mettre à jour la chambre'
                )}
              </button>
              {editingRoom && (
                <button type="button" onClick={()=>{setEditingRoom(null); setRoomForm({ name: '', description: '', features: [], maxGuests: 1, priceNote: "Contactez-nous pour plus d'informations", images: [], isAvailable: true, size: '', bedType: '' });}} className="px-4 py-2 border rounded">Annuler</button>
              )}
            </div>
          </form>

          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Chambres existantes ({rooms.length})</h3>
              <button hidden
                onClick={async()=>{
                  if(!confirm('Créer les 5 chambres par défaut ?')) return;
                  const presets: Omit<Room,'id'|'createdAt'|'updatedAt'>[] = [
                    {
                      name:'Chambre Standard single',
                      description:'Confortable et fonctionnelle, idéale pour un s��jour court ou professionnel.',
                      features:['1 grand lit','Salle de bain privative avec douche','Climatisation & chauffage','TV avec chaînes internationales','Wi-Fi gratuit','Bureau & espace de rangement','Mini-réfrigérateur'],
                      maxGuests:1, priceNote:"Contactez-nous pour plus d'informations", images:[], isAvailable:true, size:'', bedType:'1 grand lit'
                    },
                    {
                      name:'Chambre Double Deluxe',
                      description:'Spacieuse et élégamment décorée pour un séjour à deux sous le signe du confort.',
                      features:['1 lit King Size','Salle de bain moderne avec douche à l’italienne','Climatisation individuelle','Télévision avec chaînes internationales','Mini-réfrigérateur','Wi-Fi haut débit','Balcon privé'],
                      maxGuests:2, priceNote:"Contactez-nous pour plus d'informations", images:[], isAvailable:true, size:'', bedType:'1 King Size'
                    },
                    {
                      name:'Chambre Twin (standard double)',
                      description:'Pour ceux qui voyagent à deux, avec le confort de lits séparés.',
                      features:['2 lits simples','Salle de bain moderne avec douche à l’italienne','Climatisation individuelle','Télévision avec chaînes internationales','Mini-réfrigérateur','Wi-Fi haut débit','Balcon privé'],
                      maxGuests:2, priceNote:"Contactez-nous pour plus d'informations", images:[], isAvailable:true, size:'', bedType:'2 lits simples'
                    },
                    {
                      name:'Chambre Triple',
                      description:'Idéale pour les familles ou les groupes de trois personnes.',
                      features:['3 lits simples','Salle de bain','Télévision, climatisation, Wi-Fi gratuit','Espace de rangement adapté','Lit bébé disponible sur demande'],
                      maxGuests:3, priceNote:"Contactez-nous pour plus d'informations", images:[], isAvailable:true, size:'', bedType:'3 lits simples'
                    },
                    {
                      name:'Chambre Familiale',
                      description:'Spacieuse et chaleureuse, conçue pour accueillir toute la famille.',
                      features:['1 lit King Size + 3 lits simples','Salle de bain','Télévision, Wi-Fi gratuit, climatisation','Espace pour lit bébé ou lit d��appoint'],
                      maxGuests:5, priceNote:"Contactez-nous pour plus d'informations", images:[], isAvailable:true, size:'', bedType:'1 King + 3 simples'
                    }
                  ];
                  for(const pr of presets){ await addRoom(pr); }
                  await loadRooms();
                }}
                className="px-3 py-1 text-sm bg-[#A3855F] text-white rounded hover:bg-[#8f7251]"
              >
                Ajouter les 5 chambres par défaut
              </button>
            </div>
            {roomsLoading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#A3855F]"></div>
            ) : rooms.length === 0 ? (
              <p className="text-gray-500">Aucune chambre enregistrée.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rooms.map((r)=> (
                  <div key={r.id} className="border rounded-lg overflow-hidden">
                    {r.images?.[0] && <img src={r.images[0]} alt={r.name} className="w-full h-40 object-cover" />}
                    <div className="p-3">
                      <div className="flex justify-between">
                        <h4 className="font-medium">{r.name}</h4>
                        <span className="text-sm">{r.pricePerNight ? `${r.pricePerNight.toLocaleString('fr-DZ')} DA` : (r.priceNote || 'Contactez-nous')}</span>
                      </div>
                      <div className="mt-2 flex gap-2">
                        <button onClick={()=>{setEditingRoom(r); setRoomForm({ ...r, priceNote: r.pricePerNight ? `${r.pricePerNight} DA` : (r.priceNote || "Contactez-nous pour plus d'informations") });}} className="px-3 py-1 text-sm bg-yellow-500 hover:bg-yellow-600 text-white rounded">Modifier</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upload Form */}
        <div className={`bg-white rounded-lg shadow p-6 mb-8 ${activeTab !== 'gallery' ? 'hidden' : ''}`}>
          <h2 className="text-xl font-semibold text-hotel-dark mb-4">
            Ajouter une nouvelle image
          </h2>
          
          <form onSubmit={handleAddGalleryItem} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Catégorie</label>
                <select
                  value={newItem.category}
                  onChange={(e) => setNewItem(prev => ({ ...prev, category: e.target.value as GalleryItem['category'] }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#A3855F] focus:border-[#A3855F]"
                >
                  <option value="chambers">Chambres</option>
                  <option value="exterior">Extérieur</option>
                  <option value="parking">Parking</option>
                  <option value="reception">Reception</option>
                  <option value="interior">Intérieur</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Image</label>
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#A3855F] focus:border-[#A3855F]"
                />
              </div>
            </div>

            {selectedFile && (
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-sm text-gray-600">
                  Fichier sélectionné: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              </div>
            )}

            {uploadProgress && (
              <div className={`px-4 py-3 rounded border ${
                uploadProgress.includes('❌')
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : uploadProgress.includes('✅')
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-blue-50 border-blue-200 text-blue-700'
              }`}>
                {uploadProgress}
              </div>
            )}

            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-[#A3855F] text-white py-2 px-4 rounded-md hover:bg-[#8f7251] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Téléchargement en cours...' : 'Ajouter l\'image'}
            </button>
          </form>
        </div>

        {/* Gallery Items List */}
        <div className={`bg-white rounded-lg shadow p-6 ${activeTab !== 'gallery' ? 'hidden' : ''}`}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-hotel-dark">
              Images de la galerie ({galleryItems.length})
            </h2>
            <div className="flex space-x-2">
              <button
                onClick={() => {
                  console.log('Manual refresh requested by user');
                  loadGalleryItems();
                }}
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
              >
                Actualiser
              </button>
            </div>
          </div>

          {galleryLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#A3855F]"></div>
            </div>
          ) : galleryItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucune image dans la galerie pour le moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryItems.map((item) => (
                <div key={item.id} className="border rounded-lg overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-gray-900">{item.title}</h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        item.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">
                      Catégorie: {getCategoryLabel(item.category)}
                    </p>
                    
                    {item.description && (
                      <p className="text-sm text-gray-600 mb-3">
                        {item.description}
                      </p>
                    )}
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleToggleActive(item)}
                        className={`px-3 py-1 text-sm rounded ${
                          item.isActive 
                            ? 'bg-yellow-500 hover:bg-yellow-600 text-white' 
                            : 'bg-green-500 hover:bg-green-600 text-white'
                        }`}
                      >
                        {item.isActive ? 'Désactiver' : 'Activer'}
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item)}
                        className="px-3 py-1 text-sm bg-red-500 hover:bg-red-600 text-white rounded"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
