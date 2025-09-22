import { useState, useEffect } from 'react';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import SubNavigation from "../components/SubNavigation";
import Footer from "../components/Footer";
import { getGalleryItems, getGalleryItemsByCategory, GalleryItem } from '../lib/hotelCollections';
import { useI18n } from '../contexts/I18nContext';

export default function Galerie() {
  const { t } = useI18n();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<GalleryItem['category'] | 'all'>('all');
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  const handleMenuToggle = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSidebarClose = () => {
    setIsSidebarOpen(false);
  };

  // Load gallery items on component mount
  useEffect(() => {
    loadGalleryItems();
  }, []);

  // Scroll reveal animations (match Services/APropos behavior)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const all = Array.from(document.querySelectorAll<HTMLElement>('.js-reveal'));
    if (reduceMotion) {
      all.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.filter = 'none';
      });
      return;
    }

    const setInitial = (el: HTMLElement) => {
      const isImg = el.tagName.toLowerCase() === 'img';
      const left = el.classList.contains('js-reveal-left');
      const right = el.classList.contains('js-reveal-right');
      const zoom = el.classList.contains('js-reveal-zoom');
      let transform = 'translateY(16px)';
      if (left) transform = 'translateX(-24px)';
      else if (right) transform = 'translateX(24px)';
      else if (zoom) transform = 'scale(0.96)';
      else if (isImg) transform = 'translateY(16px) scale(0.98)';

      el.style.opacity = '0';
      el.style.transform = transform;
      el.style.willChange = 'opacity, transform, filter';
      if (zoom || isImg) el.style.filter = 'blur(3px)';
      el.style.transition = 'opacity 800ms cubic-bezier(0.2, 0.6, 0, 1), transform 900ms cubic-bezier(0.2, 0.6, 0, 1), filter 700ms ease-out';
    };

    all.forEach(setInitial);

    const groups = Array.from(document.querySelectorAll<HTMLElement>('.stagger'));
    groups.forEach((group) => {
      const items = Array.from(group.querySelectorAll<HTMLElement>('.js-reveal'));
      items.forEach((el, i) => {
        el.style.transitionDelay = `${i * 90}ms`;
      });
    });

    all.forEach((el, i) => {
      if (!el.style.transitionDelay) el.style.transitionDelay = `${Math.min((i % 6) * 90, 450)}ms`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            requestAnimationFrame(() => {
              el.style.opacity = '1';
              el.style.transform = 'none';
              el.style.filter = 'blur(0px)';
            });
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
    );

    all.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const loadGalleryItems = async () => {
    setLoading(true);
    try {
      const items = await getGalleryItems();
      setGalleryItems(items.filter(item => item.isActive).sort((a, b) => a.order - b.order));
    } catch (error) {
      console.error('Error loading gallery items:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter items by category
  const filteredItems = selectedCategory === 'all' 
    ? galleryItems 
    : galleryItems.filter(item => item.category === selectedCategory);

  const categories = [
    { value: 'all' as const, key: 'gallery.filter.all' },
    { value: 'chambers' as const, key: 'gallery.filter.rooms' },
    { value: 'exterior' as const, key: 'gallery.filter.exterior' },
    { value: 'parking' as const, key: 'gallery.filter.parking' },
    { value: 'reception' as const, key: 'gallery.filter.reception' },
    { value: 'interior' as const, key: 'gallery.filter.interior' }
  ] as const;

  const getCategoryCount = (category: GalleryItem['category'] | 'all') => {
    if (category === 'all') return galleryItems.length;
    return galleryItems.filter(item => item.category === category).length;
  };

  const openImageModal = (item: GalleryItem) => {
    setSelectedImage(item);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  const nextImage = () => {
    if (!selectedImage) return;
    const currentIndex = filteredItems.findIndex(item => item.id === selectedImage.id);
    const nextIndex = (currentIndex + 1) % filteredItems.length;
    setSelectedImage(filteredItems[nextIndex]);
  };

  const prevImage = () => {
    if (!selectedImage) return;
    const currentIndex = filteredItems.findIndex(item => item.id === selectedImage.id);
    const prevIndex = (currentIndex - 1 + filteredItems.length) % filteredItems.length;
    setSelectedImage(filteredItems[prevIndex]);
  };

  return (
    <div className="min-h-screen bg-hotel-cream">
      <Header onMenuToggle={handleMenuToggle} isMenuOpen={isSidebarOpen} />
      <Sidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />
      <SubNavigation />
      
      <main className="pt-24 lg:pt-20">
        {/* Hero Section */}
        <div className="bg-hotel-dark py-8">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-2xl lg:text-3xl font-bold text-white mb-6 js-reveal js-reveal-up" style={{fontFamily: 'Noto Serif HK, serif'}}>
              {t('section.gallery')}
            </h1>
            <p className="text-lg text-hotel-cream max-w-3xl mx-auto js-reveal js-reveal-up" style={{fontFamily: 'Noto Serif HK, serif'}}>
              {t('gallery.desc')}
            </p>
          </div>
        </div>

        {/* Gallery Content */}
        <div className="bg-hotel-cream container mx-auto px-6 pt-[38px] pb-12">
          {/* Category Filter */}
          <div className="mb-8">
            <div className="flex flex-wrap justify-center gap-2 stagger">
              {categories.map((category) => (
                <button
                  key={category.value}
                  onClick={() => setSelectedCategory(category.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors js-reveal js-reveal-up ${
                    selectedCategory === category.value
                      ? 'bg-[#A3855F] text-white'
                      : 'bg-white text-hotel-dark hover:bg-[#A3855F] hover:text-white border border-gray-300'
                  }`}
                >
                  {t(category.key)} ({getCategoryCount(category.value)})
                </button>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#A3855F]"></div>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {selectedCategory === 'all'
                  ? t('gallery.emptyAll')
                  : `${t('gallery.emptyFor')} "${t(categories.find(c => c.value === selectedCategory)?.key || '')}".`
                }
              </p>
            </div>
          ) : (
            /* Gallery Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 stagger">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="group cursor-pointer overflow-hidden rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300"
                  onClick={() => openImageModal(item)}
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 js-reveal js-reveal-zoom will-change-transform"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Image Modal */}
        {selectedImage && (
          <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
            <div className="relative max-w-4xl max-h-full">
              {/* Close Button */}
              <button
                onClick={closeImageModal}
                className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Navigation Arrows */}
              {filteredItems.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10"
                  >
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10"
                  >
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </>
              )}

              {/* Image */}
              <img
                src={selectedImage.imageUrl}
                alt={selectedImage.title}
                className="max-w-full max-h-full object-contain"
              />

              {/* Image Info */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-6">
                <h3 className="text-white text-xl font-medium mb-2" style={{fontFamily: 'Noto Serif HK, serif'}}>
                  {selectedImage.title}
                </h3>
                {selectedImage.description && (
                  <p className="text-gray-300">
                    {selectedImage.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
}
