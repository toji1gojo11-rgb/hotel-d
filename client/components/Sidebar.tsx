import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { t } = useI18n();
  return (
    <>
      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-80 bg-hotel-cream z-50 transform transition-transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <img
              src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/logo-secend-1-2d219f?format=webp&width=800"
              alt="Downtown Hotel"
              className="h-14 w-auto object-contain"
            />
            <button
              onClick={onClose}
              className="p-2 text-hotel-dark hover:text-hotel-gold transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-4 flex-1">
            <Link to="/" className="block text-hotel-dark hover:text-hotel-gold transition-colors font-medium">
              {t('nav.home')}
            </Link>
            <Link to="/chambres" className="block text-hotel-dark hover:text-hotel-gold transition-colors font-medium">
              {t('section.rooms')}
            </Link>
            <Link to="/galerie" className="block text-hotel-dark hover:text-hotel-gold transition-colors font-medium">
              {t('section.gallery')}
            </Link>
            <Link to="/a-propos/services" className="block text-hotel-dark hover:text-hotel-gold transition-colors font-medium">
              {t('nav.services')}
            </Link>
            <Link to="/a-propos" className="block text-hotel-dark hover:text-hotel-gold transition-colors font-medium">
              {t('nav.about')}
            </Link>
            <Link to="/contact" className="block text-hotel-dark hover:text-hotel-gold transition-colors font-medium">
              {t('section.contact')}
            </Link>
          </nav>

          {/* Contact Information */}
          <div className="border-t border-hotel-gold pt-6 space-y-4 mt-auto">
            <div className="flex items-center space-x-3">
              <img
                src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/geolocation-icon-7ae629?format=webp&width=800"
                alt="Location"
                className="w-3.5 h-5"
              />
              <span className="text-hotel-dark text-sm">Cité Dubaï, 19500 El Eulma, Sétif Algérie</span>
            </div>
            
            <div className="flex items-center space-x-3">
              <img 
                src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/phone-icon-69a6c3?format=webp&width=800"
                alt="Phone"
                className="w-4 h-4.5"
              />
              <span className="text-hotel-dark text-sm">(+213) 030 78 18 00</span>
            </div>
            
            <div className="flex items-center space-x-3">
              <img
                src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/cell-phone-icon-7cfefa?format=webp&width=800"
                alt="Mobile"
                className="w-3 h-4.5"
              />
              <span className="text-hotel-dark text-sm">&nbsp;(+213) 0563 05 46 31</span>
            </div>
            
            <div className="flex items-center space-x-3">
              <img
                src="https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/email-icon-c662ff?format=webp&width=800"
                alt="Email"
                style={{width: "17px", height: "10px"}}
              />
              <span className="text-hotel-dark text-sm">direction@hotel-downtown.com</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
