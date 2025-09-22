import { Link } from 'react-router-dom';

import { useI18n } from "../contexts/I18nContext";

export default function Footer() {
  const { t, lang } = useI18n();
  return (
    <footer className="bg-hotel-dark text-white">
      {/* Logo at top */}
      <img
        src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/logo-secend-2-ef4207?format=webp&width=800"
        alt="Downtown Hotel"
        className="block h-[86px] w-auto object-contain mx-auto" style={{paddingTop: '8px'}}
      />
      
      <div className="container mx-auto px-5 pb-6">
        <div style={{ display: 'flex', flexDirection: 'column', margin: '0 15px', padding: '0 10px' }}>
          <div style={{
            gap: '20px',
            display: 'flex',
            height: 'auto',
            flexGrow: '0',
            '@media (max-width: 991px)': {
              flexDirection: 'column',
              alignItems: 'stretch',
              gap: '0px',
            }
          }}>
            {/* Left Column - Navigation */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              lineHeight: 'normal',
              width: '50%',
              marginLeft: '0px',
              '@media (max-width: 991px)': {
                width: '100%',
                marginLeft: 0,
              }
            }}>
              <div className={`flex flex-col md:flex-row gap-6 md:gap-12 ${lang === 'AR' ? 'ml-auto' : 'mr-auto'}`} style={{flexGrow: '0'}}>
                <div className="space-y-4">
                  <h3 className={`text-lg font-semibold mb-6 ${lang === 'AR' ? 'text-right' : ''}`}>{t('footer.navigation')}</h3>
                  <div className="space-y-3">
                    <Link to="/" className={`block hover:text-hotel-gold transition-colors ${lang === 'AR' ? 'text-right' : ''}`}>{t('nav.home')}</Link>
                    <Link to="/chambres" className={`block hover:text-hotel-gold transition-colors ${lang === 'AR' ? 'text-right' : ''}`}>{t('section.rooms')}</Link>
                    <Link to="/galerie" className={`block hover:text-hotel-gold transition-colors ${lang === 'AR' ? 'text-right' : ''}`}>{t('section.gallery')}</Link>
                  </div>
                </div>

                <div className={`flex flex-col justify-end ${lang === 'AR' ? 'items-end' : 'items-start'} md:justify-start lg:justify-end`}>
                  <Link to="/a-propos/services" className={`block hover:text-hotel-gold transition-colors mt-3 ${lang === 'AR' ? 'text-right' : ''}`}>{t('nav.services')}</Link>
                  <Link to="/a-propos" className={`block hover:text-hotel-gold transition-colors mt-3 ${lang === 'AR' ? 'text-right' : ''}`}>{t('nav.about')}</Link>
                  <Link to="/contact" className={`block hover:text-hotel-gold transition-colors mt-3 ${lang === 'AR' ? 'text-right' : ''}`}>{t('section.contact')}</Link>
                </div>
                <div className="pt-9"></div>
              </div>
            </div>

            {/* Right Column - Contact Info */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              lineHeight: 'normal',
              width: '50%',
              marginLeft: '20px',
              '@media (max-width: 991px)': {
                width: '100%',
                marginLeft: 0,
              }
            }}>
              <div className={`${lang === 'AR' ? 'text-left mr-auto' : 'text-left ml-auto'}`}>
                <div>
                  <p className="text-sm">(+213) 0563 05 46 31</p>
                  <p className="text-sm mt-2.5">(+213) 030 78 18 00</p>
                  <p className="text-sm mt-2.5">direction@hotel-downtown.com</p>
                  <p className="text-sm mt-2.5">
                    Cité Dubaï, 19500 El Eulma,<br />
                    Sétif Algérie
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Icons */}
        <div className="flex items-center justify-center space-x-4">
          <a href="https://www.facebook.com/share/1CBRnqZb8P/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:scale-110 transition-transform">
            <img
              src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/fb-icon-7e228c?format=webp&width=800"
              alt="Facebook"
              className="w-6 h-6"
              style={lang === 'AR' ? { marginLeft: '16px' } : {}}
            />
          </a>
          <a href="https://www.instagram.com/down.town.hotel?igsh=aGI4N2hpNjl6aGhu" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:scale-110 transition-transform">
            <img
              src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/insta-icon-acae33?format=webp&width=800"
              alt="Instagram"
              className="w-6 h-6"
            />
          </a>
          <a href="https://www.tiktok.com/@hotel.down.town?_t=ZS-8zj7FkhIgFU&_r=1" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="hover:scale-110 transition-transform">
            <div
              className="w-6 h-6 rounded-md"
              style={{
                backgroundImage: 'linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.15)), url("https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F0a789c6792ea4f6ba86130273a6d4570?format=webp&width=800")',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
              aria-hidden
            />
          </a>
        </div>

        {/* Copyright */}
        <div className="mt-3 pt-2.5 border-t border-gray-700">
          <div className="text-sm text-gray-400 text-center">
            Copyright © 2025 Downtown Hotel El Eulma.
          </div>
        </div>
      </div>
    </footer>
  );
}
