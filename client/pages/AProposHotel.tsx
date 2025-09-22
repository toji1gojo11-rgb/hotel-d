import { useState, useEffect } from 'react';
import Header from '../components/Header';
import { useI18n } from '../contexts/I18nContext';
import Sidebar from '../components/Sidebar';
import SubNavigation from '../components/SubNavigation';
import Footer from '../components/Footer';
import { Shirt, Cigarette, Wifi } from "lucide-react";

export default function AProposHotel() {
  const { t } = useI18n();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleMenuToggle = () => setIsSidebarOpen(!isSidebarOpen);
  const handleSidebarClose = () => setIsSidebarOpen(false);

  // Scroll reveal animations (match Services page behavior)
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

    // Stagger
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

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'rgb(253, 250, 249)', color: 'rgb(20, 8, 23)' }}>
      <Header onMenuToggle={handleMenuToggle} isMenuOpen={isSidebarOpen} />
      <Sidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />
      <SubNavigation />

      <main className="pt-20 flex flex-col">
        {/* Top block: title + big image */}
        <section className="container mx-auto px-6">
          <div className="flex justify-center mt-[32px]">
            <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F2ce8b97d5fee4d37901116520927dc48" alt="DownTown Hotel Logo" className="h-[46px] mt-3 w-auto object-contain js-reveal js-reveal-up transition-transform duration-500 will-change-transform hover:scale-[1.01]" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch mt-12 ml-px">
            {/* Left: Title, description, small thumbs, bullet list */}
            <div>
              <h1 className="text-3xl lg:text-4xl font-extrabold mb-3 js-reveal js-reveal-up" style={{ margin: '10px 0 12px', font: '800 36px/27px "Noto Serif HK", serif' }}>
                <div className="leading-[45px] md:leading-[45px] lg:leading-[27px]" style={{ fontFamily: 'Noto Serif HK, serif', fontWeight: 800 }}>
                  {t('brand.name')}
                </div>
                <br style={{ display: 'inline', fontWeight: 800 }} />
                <div className="leading-[49px] md:leading-[49px] lg:leading-[27px]" style={{ display: 'inline', fontWeight: 800, textDecoration: 'rgb(0, 0, 0)' }}>
                  {t('about.silentLuxury')}
                </div>
              </h1>
              <p className="opacity-80 js-reveal js-reveal-up" style={{ fontFamily: 'Noto Serif HK, serif', fontWeight: 400, paddingTop: '13px', marginBottom: '25px' }}>
                {t('about.p1')}
              </p>

              {/* Thumbnail */}
              <div className="flex items-center gap-3" style={{ paddingRight: '10px' }}>
                <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F2c6b9f04e19e4aabb170646d3307e3dc" alt="Design intérieur" className="object-cover rounded w-1/2 lg:w-[32.5%] js-reveal js-reveal-up transition-transform duration-500 will-change-transform hover:scale-[1.01]" style={{ height: '158px' }} />
                <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fb0e252ddf5754e598cfdf7b2a2a7df53" alt="Design intérieur" className="object-cover rounded w-1/2 lg:w-[32.5%] js-reveal js-reveal-up transition-transform duration-500 will-change-transform hover:scale-[1.01]" style={{ height: '158px' }} />
                <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F08e776e361ca4b2c824945f9ba030bde" alt="Design intérieur" className="hidden lg:block object-cover rounded lg:w-[32.5%] js-reveal js-reveal-up transition-transform duration-500 will-change-transform hover:scale-[1.01]" style={{ height: '158px' }} />
              </div>
              <p className="opacity-80" style={{ fontFamily: 'Noto Serif HK, serif', paddingTop: '15px' }}>
                {t('about.p2')}
              </p>
            </div>

            {/* Right: Large image */}
            <div className="h-full">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F8ce605f9093543f4891734ae185c46a7"
                alt="Salon DownTown"
                className="w-full h-full object-cover rounded js-reveal js-reveal-left transition-transform duration-500 will-change-transform hover:scale-[1.01]"
              />
            </div>
          </div>
        </section>


        <section className="container mx-auto px-6 mt-[38px] lg:mt-[82px] mb-[10px] lg:mb-[40px]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center" style={{ margin: '36px 0 16px' }}>
            <div className="relative group flex justify-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute z-20 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45 scale-[1.39] group-hover:scale-[1.46] transition duration-300 block w-28 h-28 lg:w-36 lg:h-36 border-4 border-[#1E504D] ring-0 ring-offset-2 ring-[#1E504D] group-hover:ring-4 rounded-sm"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute z-30 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 block w-24 h-24 lg:w-32 lg:h-32 border-4 border-[#1E504D] ring-0 ring-offset-2 ring-[#1E504D] group-hover:ring-4 transition duration-300 scale-[1.529] group-hover:scale-[1.6] rounded-sm"
              />
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F1921754f14e34e6bbdd630e367655e7a?format=webp&width=800"
                alt="DownTown Hotel Secondary Logo"
                className="relative z-10 max-h-[123px] lg:max-h-[176px] w-auto object-contain rounded-md transition duration-300 hover:scale-105 js-reveal js-reveal-zoom"
              />
            </div>
            <div>
              <h2 className="text-2xl lg:text-3xl font-extrabold mb-2 js-reveal js-reveal-up" style={{ fontFamily: 'Noto Serif HK, serif' }}>
                {t('about.promiseTitle')}
              </h2>
              <p className="opacity-80 js-reveal js-reveal-up" style={{ fontFamily: 'Noto Serif HK, serif' }}>
                {t('about.promiseBody')}
              </p>
            </div>
          </div>
        </section>

        {/* Gallery and Chambres CTAs */}
        <section className="container mx-auto px-6 mt-[60px]">
          <div className="flex flex-col md:flex-row gap-5 mb-[10px] stagger">
            <div className="md:w-1/2">
              <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-[20px]">
                <div className="relative">
                  <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fe72be71854794f10bde79f43886fd26f" alt="Réception" className="w-full object-cover rounded js-reveal js-reveal-zoom transition-transform duration-500 will-change-transform hover:scale-[1.01]" style={{ aspectRatio: '1 / 1.05' }} />
                  <div className="lg:hidden absolute top-[20px] left-0 js-reveal js-reveal-up" style={{ backgroundColor: '#a3855f', color: 'rgba(255, 255, 255, 1)', padding: '6px 20px', font: '700 20px/36px "Noto Serif HK", serif' }}>
                    {t('section.gallery')}
                  </div>
                  <div className="hidden lg:block absolute top-[20px] left-0 js-reveal js-reveal-up" style={{ backgroundColor: '#a3855f', color: 'rgba(255, 255, 255, 1)', padding: '6px 48px 6px 20px', font: '700 20px/36px "Noto Serif HK", serif', marginLeft: 'calc(90% - 48px)' }}>
                    {t('section.gallery')}
                  </div>
                </div>
                <div style={{ fontWeight: 400, alignSelf: 'stretch', display: 'flex', flexDirection: 'column', minHeight: 'auto' }}>
                  <div className="hidden" style={{ backgroundColor: '#a3855f', color: 'rgba(255, 255, 255, 1)', height: 'auto', textAlign: 'left', margin: '20px 0 10px 0', padding: '6px 0 6px 20px', font: '700 20px/36px "Noto Serif HK", serif' }}>
                    {t('section.gallery')}
                  </div>
                  <div className="js-reveal js-reveal-up mt-0 lg:mt-[95px]" style={{ fontWeight: 400, opacity: 0.8 }}>
                    {t('gallery.desc')}
                  </div>
                  <div className="mt-3 lg:mt-auto">
                    <button
                      onClick={() => (window.location.href = '/galerie')}
                      className="block py-3 px-8 transition-all duration-300 border-[2.5px] border-[#A3855F] overflow-hidden mx-auto lg:mx-0 js-reveal js-reveal-up"
                      style={{
                        font: '500 16px Noto Serif HK, serif',
                        backgroundColor: 'rgba(255, 255, 255, 1)',
                        color: 'rgba(6, 17, 43, 1)',
                        marginBottom: '6px'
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
              </div>
            </div>
            <div className="md:w-1/2 md:ml-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-[20px] mb-8">
                <div className="relative">
                  <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fd3694d6761024eb59269589dbfd323fb" alt="Petit-déjeuner" className="w-full object-cover rounded js-reveal js-reveal-zoom transition-transform duration-500 will-change-transform hover:scale-[1.01]" style={{ aspectRatio: '1 / 1.05' }} />
                  <div className="lg:hidden absolute top-[20px] left-0 js-reveal js-reveal-up" style={{ backgroundColor: '#a3855f', color: 'rgba(255, 255, 255, 1)', padding: '6px 20px', font: '700 20px/36px "Noto Serif HK", serif' }}>
                    {t('section.roomsShort')}
                  </div>
                  <div className="hidden lg:block absolute top-[20px] left-0 js-reveal js-reveal-up" style={{ backgroundColor: '#a3855f', color: 'rgba(255, 255, 255, 1)', padding: '6px 48px 6px 20px', font: '700 20px/36px "Noto Serif HK", serif', marginLeft: 'calc(90% - 48px)' }}>
                    {t('section.roomsShort')}
                  </div>
                </div>
                <div style={{ fontWeight: 400, alignSelf: 'stretch', display: 'flex', flexDirection: 'column', minHeight: 'auto' }}>
                  <div className="hidden" style={{ backgroundColor: '#a3855f', color: 'rgba(255, 255, 255, 1)', textDecoration: 'rgb(255, 255, 255)', margin: '20px 0 10px 0', padding: '6px 0 6px 20px', font: '700 20px/36px "Noto Serif HK", serif' }}>
                    {t('section.roomsShort')}
                  </div>
                  <p className="opacity-80 js-reveal js-reveal-up mt-0 lg:mt-[95px]">{t('about.roomsPitch')}</p>
                  <div className="mt-3 lg:mt-auto">
                    <button
                      onClick={() => (window.location.href = '/chambres')}
                      className="block py-3 px-8 transition-all duration-300 border-[2.5px] border-[#A3855F] overflow-hidden mx-auto lg:mx-0 js-reveal js-reveal-up"
                      style={{
                        font: '500 16px Noto Serif HK, serif',
                        backgroundColor: 'rgba(255, 255, 255, 1)',
                        color: 'rgba(6, 17, 43, 1)',
                        marginBottom: '6px'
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
                      {t('rooms.ctaAll')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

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

          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div>
              <div
                className="bg-white py-6 px-6 lg:py-9 lg:px-6 flex flex-col overflow-hidden js-reveal js-reveal-left relative group"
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

            <div
              className="bg-white py-6 px-6 lg:py-9 lg:px-6 flex flex-col overflow-hidden border-hotel-dark js-reveal js-reveal-right relative group"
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
