import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import SubNavigation from '../components/SubNavigation';
import Footer from '../components/Footer';
import { Shirt, Cigarette, Wifi } from "lucide-react";
import { useI18n } from '../contexts/I18nContext';

export default function Services() {
  const { t, lang } = useI18n();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleMenuToggle = () => setIsSidebarOpen(!isSidebarOpen);
  const handleSidebarClose = () => setIsSidebarOpen(false);

  // Scroll reveal animations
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

    // Stagger within declared groups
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

      <main className="pt-24 lg:pt-20">
        {/* Top block: title + big image */}
        <section className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start mt-0 lg:mt-[68px] ml-px">
            {/* Left: Title, description, small thumbs, bullet list */}
            <div>
              <h1 className="text-3xl lg:text-4xl font-extrabold mb-3 js-reveal js-reveal-up" style={{fontFamily: 'Noto Serif HK, serif'}}>
                {t('services.title')}
              </h1>
              <p className="opacity-80 mb-6 js-reveal js-reveal-up" style={{fontFamily: 'Noto Serif HK, serif'}}>
                {t('services.intro')}
              </p>

              {/* Mobile/Tablet image between intro and services */}
              <div className="lg:hidden mt-4">
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Ff6eddcec8e3b4055a8be5acaa0f2d226?format=webp&width=1400"
                  alt="Salon DownTown"
                  className="w-full object-cover rounded js-reveal js-reveal-zoom transition-transform duration-500 will-change-transform hover:scale-[1.01]"
                />
              </div>

              {/* Thumbnail */}
              <div className="flex items-center">
                <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F9ac53213a6fa4a04acfa53712b5b15bd?format=webp&width=400" alt="Design intérieur" className={`hidden lg:block h-[171px] w-[309px] object-cover rounded ${lang === 'AR' ? 'mr-auto' : 'ml-auto'} mt-[10px] js-reveal js-reveal-up transition-transform duration-500 will-change-transform hover:scale-[1.01]`} />
              </div>
              <div className="flex flex-row stagger">
                <div className="mt-[21px] space-y-2 stagger" style={{font: '700 21px/41px "Noto Serif HK", serif'}}>
                  <div className="flex items-center gap-2 js-reveal js-reveal-up"><Shirt className="w-[25px] h-[25px] text-[#A3855F]" /><span>{t('services.laundry')}</span></div>
                  <div className="flex items-center gap-2 js-reveal js-reveal-up"><Cigarette className="w-[25px] h-[25px] text-[#A3855F]" /><span>{t('services.smokingTerrace')}</span></div>
                  <div className="flex items-center gap-2 js-reveal js-reveal-up"><Wifi className="w-[25px] h-[25px] text-[#A3855F]" /><span>{t('services.wifi')}</span></div>
                </div>
                <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F915cc7bd531c483986c471c11cc6e1ea" alt="Accueil" className={`hidden lg:block h-[174px] w-[152px] object-cover rounded ${lang === 'AR' ? 'mr-auto' : 'ml-auto'} mt-[10px] js-reveal`} />
              </div>
            </div>

            {/* Right: Large image */}
            <div>
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Ff6eddcec8e3b4055a8be5acaa0f2d226?format=webp&width=1400"
                alt="Salon DownTown"
                className="hidden lg:block w-full h-[345px] object-cover rounded js-reveal js-reveal-left transition-transform duration-500 will-change-transform hover:scale-[1.01]"
              />
              <div className="flex flex-row stagger">
                <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fcd7ec6c6e4014649b7d53f8f408de331" alt="Accueil" className="hidden lg:block h-[212px] w-[168px] object-cover rounded ml-auto mt-[10px] js-reveal js-reveal-up transition-transform duration-500 will-change-transform hover:scale-[1.01]" />
                <img src="https://cdn.builder.io/api/v1/image/assets%2Fc94599a33aea47c8bbd57af961d464e9%2F595a71295ea84cd9829bcde92e8b160b" alt="Terrasse" className="hidden lg:block h-[158px] w-full object-cover rounded ml-auto mt-[10px] pl-[10px] js-reveal js-reveal-up transition-transform duration-500 will-change-transform hover:scale-[1.01]" />
              </div>
            </div>
          </div>
        </section>

        {/* Alternating feature rows */}
        <section className="container mx-auto px-6 mt-[60px]">
          <div className="flex flex-col md:flex-row gap-5 mb-[10px] stagger">
            <div className="md:w-1/3">
              <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-[15px] mb-8 stagger">
                <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fb613cd003a584c6b92d386fbbbb91f1c?format=webp&width=1200" alt="Réception" className="w-full object-cover rounded js-reveal js-reveal-left transition-transform duration-500 will-change-transform hover:scale-[1.01]" style={{ aspectRatio: '1 / 1.45' }} />
                <div>
                  <h2 className="font-bold mb-1 js-reveal js-reveal-left" style={{font: '700 26px/36px "Noto Serif HK", serif'}}>{t('services.receptionTitle')}</h2>
                  <p className="opacity-80 js-reveal js-reveal-left">{t('services.receptionDesc')}</p>
                </div>
              </div>
            </div>
            <div className="md:w-1/3 md:ml-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-[15px] mb-8 stagger">
                <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F5358c685bce045d483ab721f3af3a1d8" alt="Petit-déjeuner" className="w-full object-cover rounded js-reveal js-reveal-left transition-transform duration-500 will-change-transform hover:scale-[1.01]" style={{ aspectRatio: '1 / 1.45' }} />
                <div style={{ fontWeight: 400, alignSelf: 'center' }}>
                  <div className="js-reveal js-reveal-left" style={{ backgroundColor: 'rgba(255, 255, 255, 0)', color: 'rgba(20, 8, 23, 1)', textDecoration: 'rgb(255, 255, 255)', marginBottom: '4px', font: '700 26px/36px "Noto Serif HK", serif' }}>
                    {t('services.breakfastTitle')}
                  </div>
                  <p className="opacity-80 js-reveal js-reveal-left">{t('services.breakfastDesc')}</p>
                </div>
              </div>
            </div>
            <div className="md:w-1/3 md:ml-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-[15px] mb-8 stagger">
                <img src="https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fb71697693b044295be4f0abe39ea643b" alt="Parking" className="w-full object-cover rounded js-reveal js-reveal-left transition-transform duration-500 will-change-transform hover:scale-[1.01]" style={{ aspectRatio: '1 / 1.45' }} />
                <div>
                  <h2 className="font-bold mb-1 js-reveal js-reveal-left" style={{font: '700 26px/36px "Noto Serif HK", serif'}}>{t('services.parkingTitle')}</h2>
                  <p className="opacity-80 js-reveal js-reveal-left">{t('services.parkingDesc')}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-6 mt-[60px]">
          <div className="flex flex-col md:flex-row gap-5 mb-[10px] stagger">
            <div className="md:w-1/2">
              <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-[20px] stagger">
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
              <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-[20px] mb-8 stagger">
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
                    CHAMBRES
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

          <div className="grid grid-cols-1 lg:grid-cols-2 stagger">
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
                    backgroundSize: 'cover',
                    aspectRatio: '1 / 1.05'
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
                  backgroundImage: 'url("https://cdn.builder.io/api/v1/image/assets%2F7dd22e6c2bd9465ba221ae489eea376d%2Fb883b3de58ab476eabb6c985114a8df6?format=webp&width=800")',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'center',
                  backgroundSize: 'cover',
                  aspectRatio: '1 / 1.05'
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
