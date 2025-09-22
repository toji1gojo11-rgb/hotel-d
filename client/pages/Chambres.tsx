import { useEffect, useState } from 'react';
import type { SVGProps } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import SubNavigation from '../components/SubNavigation';
import { useI18n } from '../contexts/I18nContext';
import Footer from '../components/Footer';
import { getRooms, Room } from '../lib/hotelCollections';
import RoomImageCarousel from '../components/RoomImageCarousel';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Snowflake, Wifi, Briefcase, Bed, Users } from 'lucide-react';

function UsersThreeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="7" r="4" />
      <circle cx="5" cy="10" r="3" />
      <circle cx="19" cy="10" r="3" />
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <path d="M7 21v-2a4 4 0 0 1 3-3.87" />
      <path d="M17 21v-2a4 4 0 0 0-3-3.87" />
    </svg>
  );
}

export default function Chambres() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const getExtraDetails = (name: string): string[] => {
    const n = (name || '').trim().toLowerCase();
    if (n === 'chambre double deluxe') return [t('amenity.acHeat'), t('amenity.wifi'), t('amenity.desk'), t('amenity.oneBigBed')];
    if (n === 'chambre standard single' || n === 'chambre standard') return [t('rooms.extra.standard')];
    if (n === 'chambre triple') return [t('rooms.extra.triple')];
    if (n === 'chambre standard double' || n === 'chambre twin') return [t('rooms.extra.twin')];
    if (n === 'chambre familiale') return [t('rooms.extra.family')];
    return [];
  };

  type AmenityLegacy = { title: string; Icon: any };
  const getAmenityIcons = (name: string): AmenityLegacy[] => {
    const n = (name || '').trim().toLowerCase();
    if (n === 'chambre double deluxe') {
      return [
        { title: t('amenity.acHeat'), Icon: Snowflake },
        { title: t('amenity.wifi'), Icon: Wifi },
        { title: t('amenity.for2'), Icon: Users },
        { title: t('amenity.oneBigBed'), Icon: Bed },
      ];
    }
    if (n === 'chambre standard single' || n === 'chambre standard') {
      return [
        { title: t('amenity.acHeat'), Icon: Snowflake },
        { title: t('amenity.wifi'), Icon: Wifi },
        { title: t('amenity.desk'), Icon: Briefcase },
        { title: t('amenity.oneBigBed'), Icon: Bed },
      ];
    }
    if (n === 'chambre standard double' || n === 'chambre twin') {
      return [
        { title: t('amenity.acHeat'), Icon: Snowflake },
        { title: t('amenity.wifi'), Icon: Wifi },
        { title: t('amenity.twoBeds'), Icon: Bed },
        { title: t('amenity.for2'), Icon: Users },
      ];
    }
    if (n === 'chambre triple') {
      return [
        { title: t('amenity.acHeat'), Icon: Snowflake },
        { title: t('amenity.wifi'), Icon: Wifi },
        { title: t('amenity.for3'), Icon: UsersThreeIcon },
        { title: t('amenity.comfyBed'), Icon: Bed },
      ];
    }
    if (n === 'chambre familiale') {
      return [
        { title: t('amenity.acHeat'), Icon: Snowflake },
        { title: t('amenity.wifi'), Icon: Wifi },
        { title: t('amenity.for5'), Icon: UsersFiveIcon },
        { title: t('amenity.kingBed'), Icon: Bed },
      ];
    }
    return [];
  };
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [adults, setAdults] = useState(1);
  const [enfants, setEnfants] = useState(0);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const navigate = useNavigate();

  const handleMenuToggle = () => setIsSidebarOpen(!isSidebarOpen);
  const handleSidebarClose = () => setIsSidebarOpen(false);


function UsersFiveIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="7" r="3" />
      <circle cx="7.5" cy="9" r="2" />
      <circle cx="16.5" cy="9" r="2" />
      <circle cx="4.5" cy="11" r="1.6" />
      <circle cx="19.5" cy="11" r="1.6" />
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <path d="M7 21v-2a4 4 0 0 1 3-3.8" />
      <path d="M17 21v-2a4 4 0 0 0-3-3.8" />
      <path d="M3 21v-1.5a3 3 0 0 1 2-2.6" />
      <path d="M21 21v-1.5a3 3 0 0 0-2-2.6" />
    </svg>
  );
}


  useEffect(() => {
    (async () => {
      try {
        const data = await getRooms();
        setRooms(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Hydrate from URL params
  useEffect(() => {
    const arrivalQ = searchParams.get('arrival') || '';
    const departureQ = searchParams.get('departure') || '';
    const adultsQ = parseInt(searchParams.get('adults') || '');
    const enfantsQ = parseInt(searchParams.get('enfants') || '');

    if (arrivalQ) setArrival(arrivalQ);
    if (departureQ) setDeparture(departureQ);
    if (!Number.isNaN(adultsQ) && adultsQ > 0) setAdults(adultsQ);
    if (!Number.isNaN(enfantsQ) && enfantsQ >= 0) setEnfants(enfantsQ);
  }, [searchParams]);

  // Scroll reveal animations (match Services page)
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

    // Initialize
    all.forEach(setInitial);

    // Stagger groups
    const groups = Array.from(document.querySelectorAll<HTMLElement>('.stagger'));
    groups.forEach((group) => {
      const items = Array.from(group.querySelectorAll<HTMLElement>('.js-reveal'));
      items.forEach((el, i) => {
        el.style.transitionDelay = `${i * 120}ms`;
      });
    });

    // Fallback global stagger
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

  const priceLabel = (room: Room): string | null => {
    if (room.pricePerNight && room.pricePerNight > 0) {
      return `${room.pricePerNight.toLocaleString('fr-DZ')} DA`;
    }
    const note = (room.priceNote || '').trim();
    if (!note) return null;
    const digits = note.replace(/[^\d]/g, '');
    if (digits) {
      const n = Number(digits);
      if (!Number.isNaN(n) && n > 0) {
        return `${n.toLocaleString('fr-DZ')} DA`;
      }
    }
    return null;
  };

  const filteredRooms = rooms.filter((room) => {
    const totalGuests = adults + enfants;
    if (totalGuests > 0) {
      if (room.maxGuests < totalGuests) return false;
    }
    return true;
  });

  const { t, lang } = useI18n();
  return (
    <div className="min-h-screen bg-hotel-cream">
      <Header onMenuToggle={handleMenuToggle} isMenuOpen={isSidebarOpen} />
      <Sidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />
      <SubNavigation />

      <main style={{ fontWeight: 400, paddingTop: 80 }}>
        <div className="container mx-auto px-6" style={{ width: '100%', backgroundColor: 'rgba(253, 250, 249, 1)', margin: '0 auto', padding: '0 24px', fontWeight: 400, color: '#06112B' }}>
          <div className="text-center mb-8" style={{ fontWeight: 400, marginBottom: '32px', textAlign: 'center' }}>
            <h1 className="text-2xl lg:text-3xl font-bold js-reveal js-reveal-up mt-7 lg:mt-12 mb-1" style={{ font: '700 30px/36px "Noto Serif HK", serif' }}>{t('section.rooms')}</h1>
            <p className="opacity-80 js-reveal js-reveal-up" style={{ fontFamily: 'Noto Serif HK, serif', fontWeight: 400, marginTop: '4px' }}>{t('rooms.desc')}</p>
          </div>

          {/* Filters */}
          <div className="mb-6 bg-white rounded-lg shadow p-4 js-reveal js-reveal-up" style={{ backgroundColor: 'rgb(255, 255, 255)', borderRadius: '8px', boxShadow: 'rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.1) 0px 1px 2px -1px', fontWeight: 400, marginBottom: '24px', padding: '16px' }}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 stagger">
              <div className="relative js-reveal js-reveal-up">
                <label className="block text-sm font-medium">{t('rooms.filters.people')}</label>
                <div
                  className="mt-1 w-full border rounded px-3 py-2 flex items-center justify-between cursor-pointer"
                  onClick={() => setGuestsOpen((o) => !o)}
                >
                  <span>{lang==='EN' ? `${adults} Adult${adults>1?'s':''}, ${enfants} Child${enfants>1?'ren':''}` : `${adults} Adulte${adults>1?'s':''}, ${enfants} Enfant${enfants>1?'s':''}`}</span>
                  <span className="opacity-60">▾</span>
                </div>
                {guestsOpen && (
                  <div className="absolute z-20 mt-2 w-full bg-white border rounded shadow p-3">
                    <div className="flex items-center justify-between py-1">
                      <span className="font-medium">{t('rooms.filters.adults')}</span>
                      <div className="flex items-center space-x-3">
                        <button type="button" onClick={() => setAdults((n) => Math.max(1, n - 1))} className="w-8 h-8 flex items-center justify-center border rounded-sm hover:bg-gray-100">-</button>
                        <span className="min-w-[20px] text-center">{adults}</span>
                        <button type="button" onClick={() => setAdults((n) => n + 1)} className="w-8 h-8 flex items-center justify-center border rounded-sm hover:bg-gray-100">+</button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between py-1">
                      <span className="font-medium">{t('rooms.filters.children')}</span>
                      <div className="flex items-center space-x-3">
                        <button type="button" onClick={() => setEnfants((n) => Math.max(0, n - 1))} className="w-8 h-8 flex items-center justify-center border rounded-sm hover:bg-gray-100">-</button>
                        <span className="min-w-[20px] text-center">{enfants}</span>
                        <button type="button" onClick={() => setEnfants((n) => n + 1)} className="w-8 h-8 flex items-center justify-center border rounded-sm hover:bg-gray-100">+</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="js-reveal js-reveal-up">
                <label className="block text-sm font-medium">{t('hero.checkin')}</label>
                <input
                  type="date"
                  value={arrival}
                  onChange={(e) => setArrival(e.target.value)}
                  className="mt-1 w-full border rounded px-3 py-2"
                  style={{ display: 'inline-block', borderColor: 'rgb(226, 232, 240)', borderRadius: '4px', borderWidth: '0.8px', fontWeight: 400, marginTop: '4px', width: '100%', padding: '8px 12px' }}
                />
              </div>
              <div className="js-reveal js-reveal-up">
                <label className="block text-sm font-medium">{t('hero.checkout')}</label>
                <input
                  type="date"
                  value={departure}
                  onChange={(e) => setDeparture(e.target.value)}
                  className="mt-1 w-full border rounded px-3 py-2"
                  style={{ display: 'inline-block', borderColor: 'rgb(226, 232, 240)', borderRadius: '4px', borderWidth: '0.8px', fontWeight: 400, marginTop: '4px', width: '100%', padding: '8px 12px' }}
                />
              </div>
            </div>
            {arrival && departure && new Date(arrival) > new Date(departure) && (
              <p className="text-sm text-red-600 mt-2">{t('rooms.errorInvalidDates')}</p>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#A3855F]"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger" style={{ marginBottom: '48px' }}>
              {filteredRooms.map((room) => {
                const detailUrl = `/chambre/${room.id}?arrival=${encodeURIComponent(arrival)}&departure=${encodeURIComponent(departure)}&adults=${encodeURIComponent(String(adults))}&enfants=${encodeURIComponent(String(enfants))}`;
                return (
                  <div key={room.id} className="bg-white rounded-lg shadow-sm overflow-hidden transition-shadow hover:shadow-[0_10px_28px_rgba(30,80,77,0.35)] flex flex-col h-full js-reveal js-reveal-up" style={{ backgroundColor: 'rgb(255, 255, 255)', borderRadius: '8px', fontWeight: 400, overflowX: 'hidden', overflowY: 'hidden' }}>
                    <div onClick={() => navigate(detailUrl)} className="cursor-pointer js-reveal js-reveal-zoom">
                      <RoomImageCarousel images={room.images} alt={room.name} />
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <Link to={detailUrl} className="hover:text-hotel-gold">
                          <h2 className="text-lg font-semibold" style={{ font: '600 19px/28px "Noto Serif HK", serif' }}>{room.name}</h2>
                        </Link>
                        {priceLabel(room) && (
                          <span className="px-2 py-1 text-xs rounded-full bg-[#A3855F] text-white whitespace-nowrap">{priceLabel(room)}</span>
                        )}
                      </div>
                      <p className="text-sm mt-2" style={{ fontWeight: 500 }}>{room.description}</p>
                      {(() => {
                        const icons = getAmenityIcons(room.name || '');
                        const extra = getExtraDetails(room.name || '');
                        const isDeluxe = (room.name || '').trim().toLowerCase() === 'chambre double deluxe';
                        const items = extra.length > 0 ? extra : (room.features || []).slice(0,7);
                        return (
                          <>
                            {icons.length ? (
                              <div className="flex items-center gap-[14px]" style={{ margin: '12px 0' }}>
                                {icons.map((a, idx) => (
                                  <span key={idx} title={a.title} aria-label={a.title} className="inline-flex items-center justify-center">
                                    <a.Icon className="w-7 h-7 text-[#A3855F]" />
                                  </span>
                                ))}
                              </div>
                            ) : null}
                            {isDeluxe ? (
                              <div className="font-normal" style={{ lineHeight: '25px', fontSize: '14px' }}>
                                {t('rooms.deluxeDesc')}
                              </div>
                            ) : (
                              items.length ? (
                                <ul className="text-sm mt-3 space-y-1">
                                  {items.map((text, idx) => (
                                    <div key={idx} className="list-item font-normal first:mt-0 mt-1" style={{ lineHeight: '25px' }}>{text}</div>
                                  ))}
                                </ul>
                              ) : null
                            )}
                          </>
                        );
                      })()}
                      <div className="mt-auto pt-4 flex justify-center">
                        <Link to={detailUrl} className="group inline-flex flex-col items-center justify-center text-sm font-medium text-[#A3855F] border-0 px-0 py-0">
                          <span>{t('rooms.viewDetails')}</span>
                          <span className="mt-1 h-[2px] w-full bg-[#1E504D] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {/* CONTACT Section */}
        <section id="contact" className="pt-0 pb-[52px]" style={{backgroundColor: 'rgba(253, 250, 249, 1)'}}>
          <div className="container mx-auto px-4">
            <div className="hidden lg:block" style={{height: '25px'}} />
            <div className="text-center" style={{marginBottom: '32px'}}>
              <h2 className="js-reveal js-reveal-up" style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '16px', font: '700 32px/40px Noto Serif HK, serif'}}>
                {t('section.contact')}
              </h2>
              <p className="js-reveal js-reveal-up" style={{color: 'rgba(6, 17, 43, 1)', fontWeight: '400', maxWidth: '672px', opacity: '0.8', fontFamily: 'Noto Serif HK, serif', margin: '0 auto'}}>
                {t('contact.desc')}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 stagger">
              <div>
                <div
                  className="bg-white py-6 px-0 lg:py-9 lg:px-6 flex flex-col overflow-hidden js-reveal js-reveal-left relative group"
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
                    style={{ background: 'linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35))' }}
                  />
                  <h3 className="js-reveal js-reveal-up relative z-10" style={{color: 'rgba(255, 255, 255, 1)', margin: '0 auto 10px', font: '600 20px/28px Noto Serif HK, serif'}}>
                    {t('contact.admin')}
                  </h3>
                  <div className="stagger relative z-10" style={{color: 'rgba(255, 255, 255, 1)', fontFamily: 'Noto Serif HK, serif', margin: '0 auto', display: 'flex', flexDirection: 'column'}}>
                    <div className="flex items-center" />
                    <div className="js-reveal js-reveal-up" style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                      (+213) 030 78 18 00
                    </div>
                    <div className="js-reveal js-reveal-up" style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                      (+213) 0563 05 46 31
                    </div>
                    <div className="js-reveal js-reveal-up" style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                      direction@hotel-downtown.com
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="bg-white py-6 px-0 lg:py-9 lg:px-6 flex flex-col overflow-hidden border-hotel-dark js-reveal js-reveal-right relative group"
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
                  style={{ background: 'linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35))' }}
                />
                <h3 className="js-reveal js-reveal-up relative z-10" style={{color: 'rgba(255, 255, 255, 1)', margin: '0 auto 10px', font: '600 20px/28px Noto Serif HK, serif'}}>
                  {t('contact.booking')}
                </h3>
                <div className="stagger relative z-10" style={{color: 'rgba(255, 255, 255, 1)', fontFamily: 'Noto Serif HK, serif', margin: '0 auto', display: 'flex', flexDirection: 'column'}}>
                  <div className="flex items-center" />
                  <div className="js-reveal js-reveal-up" style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                    (+213) 030 78 18 00
                  </div>
                  <div className="js-reveal js-reveal-up" style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                    (+213) 0563 05 46 30
                  </div>
                  <div className="js-reveal js-reveal-up" style={{color: 'rgba(255, 255, 255, 1)', fontWeight: '400', margin: '12px auto 0'}}>
                    reservation@hotel-downtown.com
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Button */}
            <div className="text-center mt-8">
              <button
                onClick={() => window.location.href = '/contact'}
                className="py-3 px-8 transition-all duration-300 border-[2.5px] border-[#A3855F] overflow-hidden js-reveal js-reveal-up"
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
      </main>

      <Footer />
    </div>
  );
}
