import { useState, useEffect } from 'react';
import { getGalleryItems, GalleryItem, getRooms } from '../lib/hotelCollections';
import { useI18n } from '../contexts/I18nContext';
import { Link } from 'react-router-dom';

export default function ContentSections() {
  const { t } = useI18n();
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);

  // Rooms carousel state
  const [startIndex, setStartIndex] = useState(0);
  const roomsData = [
    { name: "Standard Single", description: "Comfortable and functional, ideal for a short or business stay." },
    { name: "Standard Double", description: "Perfect for two travelers, with the comfort of separate beds." },
    { name: "Double de Luxe", description: "Spacious and elegantly decorated for a comfortable stay for two." },
    { name: "Triple", description: "Ideal for families or groups of three." },
    { name: "Familiale", description: "Spacious and welcoming, designed to accommodate the whole family." }
  ];
  // Map room names to route slugs
  const slugFor = (name: string) => {
    const n = (name || '').toLowerCase();
    if (n.includes('standard double') || n.includes('twin')) return 'standard-double';
    if (n.includes('double de luxe') || n.includes('double deluxe')) return 'double-de-luxe';
    if (n.includes('triple')) return 'triple';
    if (n.includes('famil')) return 'familiale';
    return 'standard';
  };

  // Resolve actual room IDs for detail links
  const [roomRoutes, setRoomRoutes] = useState<Record<string, string>>({});
  useEffect(() => {
    (async () => {
      try {
        const rooms = await getRooms();
        const map: Record<string, string> = {};
        rooms.forEach((r) => {
          const n = (r.name || '').toLowerCase();
          if (!map['Double de Luxe'] && (n.includes('double de luxe') || n.includes('double deluxe'))) map['Double de Luxe'] = r.id!;
          if (!map['Familiale'] && n.includes('famil')) map['Familiale'] = r.id!;
          if (!map['Triple'] && n.includes('triple')) map['Triple'] = r.id!;
          if (!map['Standard Double'] && (n.includes('standard double') || n.includes('twin'))) map['Standard Double'] = r.id!;
          if (!map['Standard Single'] && n.includes('standard') && !n.includes('double') && !n.includes('twin')) map['Standard Single'] = r.id!;
        });
        setRoomRoutes(map);
      } catch (err) {
        console.error('Failed to fetch rooms for links', err);
      }
    })();
  }, []);

  // Responsive visible count: 1 on mobile/tablet, 3 on desktop (lg ≥ 1024px)
  const [visibleCount, setVisibleCount] = useState(3);
  useEffect(() => {
    const update = () => setVisibleCount(window.innerWidth >= 1024 ? 3 : 1);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const visibleRooms = roomsData.length <= visibleCount
    ? roomsData
    : Array.from({ length: visibleCount }, (_, i) => roomsData[(startIndex + i) % roomsData.length]);

  // Animation state for smooth sliding
  const [slideStyle, setSlideStyle] = useState<{ transform: string; opacity: number }>({ transform: 'translateX(0px)', opacity: 1 });
  const runSlide = (dir: 'next' | 'prev') => {
    // phase 1: slide out
    setSlideStyle({ transform: dir === 'next' ? 'translateX(-28px)' : 'translateX(28px)', opacity: 0 });
    setTimeout(() => {
      // update items and set pre-enter offset
      setStartIndex((s) => (dir === 'next' ? (s + 1) % roomsData.length : (s - 1 + roomsData.length) % roomsData.length));
      setSlideStyle({ transform: dir === 'next' ? 'translateX(28px)' : 'translateX(-28px)', opacity: 0 });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setSlideStyle({ transform: 'translateX(0px)', opacity: 1 }));
      });
    }, 320);
  };
  const handlePrev = () => runSlide('prev');
  const handleNext = () => runSlide('next');

  // Load gallery items on component mount
  useEffect(() => {
    loadGalleryItems();
  }, []);

  const loadGalleryItems = async () => {
    try {
      const items = await getGalleryItems();
      // Filter active items and limit to 5 for home page display
      const activeItems = items.filter(item => item.isActive)
                               .sort((a, b) => a.order - b.order)
                               .slice(0, 5);
      setGalleryItems(activeItems);
    } catch (error) {
      console.error('Error loading gallery items:', error);
    } finally {
      setGalleryLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target as HTMLElement;
        if (!entry.isIntersecting) return;
        const val = el.getAttribute('data-reveal') || 'y';
        const d = parseInt(el.getAttribute('data-reveal-duration') || '', 10);
        const dur = Number.isFinite(d) && d > 0 ? d : 900;
        const dl = parseInt(el.getAttribute('data-reveal-delay') || '', 10);
        const delay = Number.isFinite(dl) && dl > 0 ? dl : 0;
        el.style.transition = `transform ${dur}ms cubic-bezier(0.2, 0.6, 0, 1), opacity ${Math.max(600, dur)}ms ease`;
        if (delay) el.style.transitionDelay = `${delay}ms`;
        if (val === 'x-left' || val === 'x-right') {
          el.style.transform = 'translateX(0px)';
        } else {
          el.style.transform = 'translateY(0px)';
        }
        el.style.opacity = '1';
        observer.unobserve(el);
        window.setTimeout(() => {
          el.style.willChange = '';
          el.style.transitionDelay = '';
          el.style.transition = '';
          el.style.transform = 'none';
        }, delay + Math.max(600, dur) + 50);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });

    els.forEach((el) => {
      const val = el.getAttribute('data-reveal') || 'y';
      el.style.opacity = '0';
      if (val === 'x-left') el.style.transform = 'translateX(-36px)';
      else if (val === 'x-right') el.style.transform = 'translateX(36px)';
      else el.style.transform = 'translateY(24px)';
      el.style.willChange = 'transform, opacity';
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* APERÇU Section */}
      <section id="apercu" data-reveal style={{backgroundColor: 'rgba(253, 250, 249, 1)', color: 'rgba(20, 8, 23, 1)', padding: '52px 0 38px'}}>
        <div className="container mx-auto px-4">
          <div style={{maxWidth: '568px', textAlign: 'center', display: 'flex', flexDirection: 'column', margin: '0 auto'}}>
            <h2 style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '10px', font: '700 32px/40px Noto Serif HK, serif'}}>
              {t('section.overview')}
            </h2>
            <h2 style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '28px', font: '500 32px/40px Noto Serif HK, serif'}}>
              {t('brand.name')}
            </h2>
            <div style={{display: 'flex', alignItems: 'center', gap: '32px', justifyContent: 'flex-start', flexDirection: 'column'}}>
              <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', margin: '0 auto'}}>
                <p style={{color: 'rgba(6, 17, 43, 1)', font: '400 16px/29px Noto Serif HK, serif'}}>
                  {t('overview.p1')}
                </p>
                <p style={{color: 'rgba(6, 17, 43, 1)', fontWeight: '400', lineHeight: '26px', marginTop: '20px', fontFamily: 'Noto Serif HK, serif'}}>
                  {t('overview.p2')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALERIE Section */}
      <section id="galerie" data-reveal style={{backgroundColor: 'rgba(253, 250, 249, 1)', padding: '52px 0'}}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '16px', font: '700 32px/40px Noto Serif HK, serif'}}>
              {t('section.gallery')}
            </h2>
            <p style={{color: 'rgba(6, 17, 43, 1)', fontWeight: '400', maxWidth: '672px', opacity: '0.8', fontFamily: 'Noto Serif HK, serif', margin: '0 auto'}}>
              {t('gallery.desc')}
            </p>
          </div>
          
          {galleryLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#A3855F]"></div>
            </div>
          ) : galleryItems.length === 0 ? (
            <div>
              {/* Desktop Layout */}
              <div className="hidden lg:flex gap-4 max-w-none mx-auto h-[421px]">
                {/* Left Column - 23% width */}
                <div className="flex flex-col gap-4" style={{width: '23%'}}>
                  <div className="flex-1 overflow-hidden  group cursor-pointer">
                    <img
                      src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/imsge1-cc0363?format=webp&width=800"
                      alt="Gallery 1"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 overflow-hidden  group cursor-pointer">
                    <img
                      src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/image2-d92643?format=webp&width=800"
                      alt="Gallery 2"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                </div>

                {/* Center Column - 54% width */}
                <div className="overflow-hidden  group cursor-pointer" style={{width: '54%'}}>
                  <img
                    src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/image3-6e5c8f?format=webp&width=800"
                    alt="Gallery 3"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>

                {/* Right Column - 23% width */}
                <div className="flex flex-col gap-4" style={{width: '23%'}}>
                  <div className="flex-1 overflow-hidden  group cursor-pointer">
                    <img
                      src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/image4-eccd9a?format=webp&width=800"
                      alt="Gallery 4"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 overflow-hidden  group cursor-pointer">
                    <img
                      src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/image5-8f209f?format=webp&width=800"
                      alt="Gallery 5"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                </div>
              </div>
              {/* Mobile/Tablet Layout */}
              <div className="lg:hidden flex flex-col gap-4">
                {[
                  "https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/imsge1-cc0363?format=webp&width=800",
                  "https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/image2-d92643?format=webp&width=800",
                  "https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/image3-6e5c8f?format=webp&width=800"
                ].map((image, index) => (
                  <div
                    key={index}
                    className="w-full overflow-hidden group cursor-pointer relative"
                    style={{
                      height: index < 2 ? '300px' : '195px'
                    }}
                  >
                    <img
                      src={image}
                      alt={`Gallery ${index + 1}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    {index === 2 && (
                      <div
                        className="absolute inset-0 z-0 pointer-events-none"
                        style={{
                          background: 'linear-gradient(to bottom, transparent 0%, rgba(253, 250, 249, 0.9) 100%)'
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              {/* Desktop Layout */}
              <div className="hidden lg:flex gap-4 max-w-none mx-auto h-[421px]">
                {/* Left Column - 23% width */}
                <div className="flex flex-col gap-4" style={{width: '23%'}}>
                  {galleryItems[0] && (
                    <div className="flex-1 overflow-hidden  group cursor-pointer">
                      <img
                        src={galleryItems[0].imageUrl}
                        alt={galleryItems[0].title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        title={galleryItems[0].description}
                      />
                    </div>
                  )}
                  {galleryItems[1] && (
                    <div className="flex-1 overflow-hidden  group cursor-pointer">
                      <img
                        src={galleryItems[1].imageUrl}
                        alt={galleryItems[1].title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        title={galleryItems[1].description}
                      />
                    </div>
                  )}
                </div>

                {/* Center Column - 54% width */}
                {galleryItems[2] && (
                  <div className="overflow-hidden  group cursor-pointer" style={{width: '54%'}}>
                    <img
                      src={galleryItems[2].imageUrl}
                      alt={galleryItems[2].title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      title={galleryItems[2].description}
                    />
                  </div>
                )}

                {/* Right Column - 23% width */}
                <div className="flex flex-col gap-4" style={{width: '23%'}}>
                  {galleryItems[3] && (
                    <div className="flex-1 overflow-hidden  group cursor-pointer">
                      <img
                        src={galleryItems[3].imageUrl}
                        alt={galleryItems[3].title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        title={galleryItems[3].description}
                      />
                    </div>
                  )}
                  {galleryItems[4] && (
                    <div className="flex-1 overflow-hidden  group cursor-pointer">
                      <img
                        src={galleryItems[4].imageUrl}
                        alt={galleryItems[4].title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        title={galleryItems[4].description}
                      />
                    </div>
                  )}
                </div>
              </div>
              {/* Mobile/Tablet Layout */}
              <div className="lg:hidden flex flex-col gap-4">
                {galleryItems.slice(0, 3).map((item, index) => (
                  <div
                    key={item.id}
                    className="w-full overflow-hidden group cursor-pointer relative"
                    style={{
                      height: index < 2 ? '300px' : '195px'
                    }}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      title={item.description}
                    />
                    {index === 2 && (
                      <div
                        className="absolute inset-0 z-0 pointer-events-none"
                        style={{
                          background: 'linear-gradient(to bottom, transparent 0%, rgba(253, 250, 249, 0.9) 100%)'
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gallery Button */}
          <div className="text-center mt-8">
            <button data-reveal data-reveal-duration="1100"
              onClick={() => window.location.href = '/galerie'}
              className="py-3 px-8 transition-all duration-300 border-[2.5px] border-[#A3855F] overflow-hidden"
              style={{
                font: '500 16px Noto Serif HK, serif',
                backgroundColor: 'rgba(255, 255, 255, 1)',
                color: 'rgba(6, 17, 43, 1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#A3855F';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                e.currentTarget.style.color = 'rgba(6, 17, 43, 1)';
              }}
            >
              {t('gallery.cta')}
            </button>
          </div>
        </div>
      </section>

      {/* AVANTAGES Section */}
      <section id="avantages" data-reveal style={{backgroundColor: 'rgba(253, 250, 249, 1)', padding: '52px 0'}}>
        <div className="container mx-auto px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 items-start" style={{gap: '66px'}}>
            {/* Left Side - Large Image */}
            <div className="relative" data-reveal="x-left" data-reveal-duration="1200">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F079b4d91adff4a78aa76364558fe9d6a"
                alt="Hotel Interior"
                className="w-full h-[600px] object-cover overflow-hidden"
              />
              <div className="absolute bottom-8 left-8 text-white">
                <span style={{color: 'rgba(30, 80, 77, 1)', font: '32px Alex Brush, sans-serif'}}>
                  {t('advantages.overlay')}
                </span>
                <p className="italic text-lg font-light" style={{fontFamily: 'Noto Serif HK, serif'}}>
                  <br />
                </p>
                <p className="italic text-lg font-light" style={{fontFamily: 'Noto Serif HK, serif'}}>
                  <br />
                </p>
              </div>
              <div className="hidden lg:block" style={{color: 'rgb(6, 17, 43)', paddingTop: '18px', font: '400 18px "Noto Serif HK", serif'}}>
                <span>
                  {t('advantages.bottom')}
                </span>
              </div>
            </div>

            {/* Right Side - Content */}
            <div data-reveal="x-right" data-reveal-duration="1200">
              {/* Header */}
              <div className="mb-8">
                <p className="text-hotel-gold text-sm font-medium mb-2 tracking-wider" style={{fontFamily: 'Noto Serif HK, serif'}}>
                  {t('advantages.why')}
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold mb-6" style={{fontFamily: 'Noto Serif HK, serif'}}>
                  <span style={{color: 'rgba(6, 17, 43, 1)'}}>
                    {t('advantages.title')}
                  </span>
                  <br />
                </h2>
              </div>

              {/* Services List */}
              <div className="space-y-4 mb-8">
                <div className="flex items-start space-x-3" data-reveal data-reveal-duration="1100" data-reveal-delay="0" style={{color: 'rgba(6, 17, 43, 1)'}}>
                  <span className="text-hotel-gold mt-1">●</span>
                  <p style={{fontFamily: 'Noto Serif HK, serif', color: 'rgb(2, 17, 12)'}}>
                    {t('advantages.b1')}
                  </p>
                </div>
                <div className="flex items-start space-x-3" data-reveal data-reveal-duration="1100" data-reveal-delay="120">
                  <span className="text-hotel-gold mt-1">●</span>
                  <p style={{fontFamily: 'Noto Serif HK, serif', color: 'rgba(6, 17, 43, 1)'}}>
                    {t('advantages.b2')}
                  </p>
                </div>
                <div className="flex items-start space-x-3" data-reveal data-reveal-duration="1100" data-reveal-delay="240">
                  <span className="text-hotel-gold mt-1">●</span>
                  <p style={{fontFamily: 'Noto Serif HK, serif', color: 'rgba(6, 17, 43, 1)'}}>
                    {t('advantages.b3')}
                  </p>
                </div>
                <div className="flex items-start space-x-3" data-reveal data-reveal-duration="1100" data-reveal-delay="360">
                  <span className="text-hotel-gold mt-1">●</span>
                  <p style={{fontFamily: 'Noto Serif HK, serif', color: 'rgba(6, 17, 43, 1)'}}>
                    {t('advantages.b4')}
                  </p>
                </div>
                <div className="flex items-start space-x-3" data-reveal data-reveal-duration="1100" data-reveal-delay="480">
                  <span className="text-hotel-gold mt-1">●</span>
                  <p style={{fontFamily: 'Noto Serif HK, serif', color: 'rgba(6, 17, 43, 1)'}}>
                    {t('advantages.b5')}
                  </p>
                </div>
              </div>

              {/* Bottom Image */}
              <div className="mt-8" data-reveal data-reveal-duration="1100">
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fc6a88f18267748cba16dd4be7c5fcc64"
                  alt="Hotel Pool"
                  className="w-full h-64 object-cover overflow-hidden"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAMBRES ET SUITES Section */}
      <section id="chambres" data-reveal="y" style={{backgroundColor: 'rgba(253, 250, 249, 1)', padding: '52px 0'}}>
        <div className="container mx-auto px-[32px] md:px-[32px] lg:px-[26px]">
          <div className="text-center mb-12" data-reveal="y" data-reveal-duration="900">
            <h2 style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '16px', font: '700 32px/40px Noto Serif HK, serif'}}>
              {t('section.rooms')}
            </h2>
            <p style={{color: 'rgba(6, 17, 43, 1)', fontWeight: '400', maxWidth: '672px', opacity: '0.8', fontFamily: 'Noto Serif HK, serif', margin: '0 auto'}}>
              {t('rooms.desc')}
            </p>
          </div>
          
          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 gap-6 lg:ml-[46px] lg:mr-[82px]" data-reveal="x-left" data-reveal-duration="1500" style={{ gap: '121px', transition: 'transform 600ms cubic-bezier(0.2, 0.6, 0, 1), opacity 500ms ease', transform: slideStyle.transform as any, opacity: slideStyle.opacity as any }}>
              {visibleRooms.map((room, index) => (
                <Link key={`${room.name}-${index}`} to={roomRoutes[room.name] ? `/chambre/${roomRoutes[room.name]}` : `/chambres/${slugFor(room.name)}`} className="block">
                  <div
                    className="bg-hotel-cream hover:shadow-lg transition-shadow flex flex-col group relative overflow-visible"
                    style={{ aspectRatio: '1 / 1.46', maxWidth: 'none' }}
                  >
                  <>
                    <div
                      aria-hidden
                      className="absolute inset-0 pointer-events-none transition-transform duration-500 ease-out group-hover:scale-105"
                      style={{
                        backgroundImage: room.name === 'Double de Luxe' ? 'url("https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F52ce5f3f45774fd788a7a173448e2b87?format=webp&width=800")' : room.name === 'Triple' ? 'url("https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F703c8d036293437aa24e7dcf01f34166?format=webp&width=800")' : room.name === 'Familiale' ? 'url("https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fe50b41a27a51457e840d36e71d4610cb?format=webp&width=800")' : room.name === 'Standard Double' ? 'url("https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F9c9162e93833452896be177b63c657dd?format=webp&width=800")' : 'url("https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F61cf0278d6c84f068e55c68ce0a70c93")',
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'center',
                        backgroundSize: 'cover'
                      }}
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 transition-transform duration-500 ease-out group-hover:scale-105"
                      style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.4))', zIndex: 9, willChange: 'opacity, transform' }}
                    />
                  </>
                  <h3
                    className="text-xl font-semibold mb-3 absolute top-0 left-0 z-20 bg-[#a3855f] text-white group-hover:bg-[rgba(30,80,77,0.75)] group-hover:text-white ml-0"
                    style={{ position: 'absolute', left: 0, top: 0, zIndex: 20, width: 'auto', marginTop: '26px', marginBottom: '12px', marginLeft: 'calc(70% - 48px)', padding: room.name === 'Triple' ? '8px 92px 8px 10px' : room.name === 'Familiale' ? '8px 64px 8px 10px' : '8px 38px 8px 8px', font: '600 20px/28px "Noto Serif HK", serif', whiteSpace: 'nowrap' }}
                  >
                    {room.name}
                  </h3>
                  <p
                    className="z-10 text-white opacity-0 translate-y-3 absolute left-6 right-6 bottom-4 group-hover:opacity-100 group-hover:translate-y-0 mb-4 transition-all duration-300"
                    style={{ fontFamily: 'Noto Serif HK, serif' }}
                  >
                    {(room.name || '').toLowerCase().includes('double')
                      ? 'Spacious and elegantly decorated for a comfortable stay for two.'
                      : (room.description || '')}
                  </p>
                  </div>
                </Link>
              ))}
            </div>
            <button
              type="button"
              aria-label="Previous"
              onClick={handlePrev}
              className="flex items-center justify-center absolute left-[-12px] top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white"
              style={{ boxShadow: 'rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.3) 0px 1px 4px 0px, rgba(0, 0, 0, 0.3) 0px 1px 2px -1px' }}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={handleNext}
              className="flex items-center justify-center absolute right-[-12px] top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white"
              style={{ boxShadow: 'rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.3) 0px 1px 4px 0px, rgba(0, 0, 0, 0.3) 0px 1px 2px -1px' }}
            >
              ›
            </button>
          </div>
        </div>
      </section>

      {/* CONTACT Section */}
      <section id="contact" data-reveal style={{backgroundColor: 'rgba(253, 250, 249, 1)', padding: '52px 0'}}>
        <div className="container mx-auto px-4">
          <div className="text-center" style={{marginBottom: '32px'}}>
            <h2 data-reveal style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '16px', font: '700 32px/40px Noto Serif HK, serif'}}>
              {t('section.contact')}
            </h2>
            <p data-reveal style={{color: 'rgba(6, 17, 43, 1)', fontWeight: '400', maxWidth: '672px', opacity: '0.8', fontFamily: 'Noto Serif HK, serif', margin: '0 auto'}}>
              {t('contact.desc')}
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div>
              <div data-reveal="x-left"
                className="bg-white p-6 lg:py-9 lg:px-6 flex flex-col overflow-hidden relative group"
                style={{
                  color: 'rgba(6, 17, 43, 1)'
                }}
              >
                <div
                  aria-hidden
                  className="absolute inset-0 z-0 pointer-events-none transition-transform duration-500 ease-out lg:group-hover:scale-105"
                  style={{
                    backgroundImage: 'url("https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F6c60103eb9154df68dfb7ddf816500fe")',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover'
                  }}
                />
                <div
                  aria-hidden
                  className="absolute inset-0 z-0 pointer-events-none"
                  style={{ background: 'linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45))' }}
                />
                <h3 className="relative z-10" style={{color: 'rgba(255, 255, 255, 1)', margin: '0 auto 10px', font: '600 20px/28px Noto Serif HK, serif'}}>
                  {t('contact.admin')}
                </h3>
                <div className="relative z-10" style={{color: 'rgba(255, 255, 255, 1)', fontFamily: 'Noto Serif HK, serif', margin: '0 auto', display: 'flex', flexDirection: 'column'}}>
                  <div className="flex items-center" />
                  <div style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                    (+213) 030 78 18 00
                  </div>
                  <div style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                    (+213) 0563 05 46 31
                  </div>
                  <div style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                    direction@hotel-downtown.com
                  </div>
                </div>
              </div>
            </div>

            <div data-reveal="x-right"
              className="bg-white p-6 lg:py-9 lg:px-6 flex flex-col overflow-hidden relative group border-hotel-dark"
              style={{
                borderColor: 'rgba(2, 8, 23, 1)',
                minHeight: '0px'
              }}
            >
              <div
                aria-hidden
                className="absolute inset-0 z-0 pointer-events-none transition-transform duration-500 ease-out lg:group-hover:scale-105"
                style={{
                  backgroundImage: 'url("https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F72a1058f550b43e79792e758d0b8a94c")',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'center',
                  backgroundSize: 'cover'
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0 z-0 pointer-events-none"
                style={{ background: 'linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45))' }}
              />
              <h3 className="relative z-10" style={{color: 'rgba(255, 255, 255, 1)', margin: '0 auto 10px', font: '600 20px/28px Noto Serif HK, serif'}}>
                {t('contact.booking')}
              </h3>
              <div className="relative z-10" style={{color: 'rgba(255, 255, 255, 1)', fontFamily: 'Noto Serif HK, serif', margin: '0 auto', display: 'flex', flexDirection: 'column'}}>
                <div className="flex items-center" />
                <div style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                  (+213) 030 78 18 00
                </div>
                <div style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                  (+213) 0563 05 46 30
                </div>
                <div style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                  reservation@hotel-downtown.com
                </div>
              </div>
            </div>
          </div>
          
          {/* Contact Button */}
          <div className="text-center mt-8">
            <button data-reveal data-reveal-duration="1100"
              onClick={() => window.location.href = '/contact'}
              className="py-3 px-8 transition-all duration-300 border-[2.5px] border-[#A3855F] overflow-hidden"
              style={{
                font: '500 16px Noto Serif HK, serif',
                backgroundColor: 'rgba(255, 255, 255, 1)',
                color: 'rgba(6, 17, 43, 1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#A3855F';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                e.currentTarget.style.color = 'rgba(6, 17, 43, 1)';
              }}
            >
              {t('contact.cta')}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
