import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';

const baseSections = [
  { id: 'apercu', key: 'section.overview' },
  { id: 'galerie', key: 'section.gallery' },
  { id: 'avantages', key: 'section.services' },
  { id: 'chambres', key: 'section.rooms' },
  { id: 'contact', key: 'section.contact' }
] as const;

export default function SubNavigation() {
  const { t, lang } = useI18n();
  const [isVisible, setIsVisible] = useState(false);
  const [activeSection, setActiveSection] = useState('apercu');
  const location = useLocation();
  const navigate = useNavigate();

  // Check if we're on home page
  const isHomePage = location.pathname === '/';

  // Determine active section based on current route
  const getActiveSectionFromRoute = (pathname: string) => {
    // Treat room detail pages as part of Chambres
    if (pathname.startsWith('/chambre')) return 'chambres';
    switch (pathname) {
      case '/contact':
        return 'contact';
      case '/galerie':
        return 'galerie';
      case '/chambres':
        return 'chambres';
      case '/a-propos':
        return 'apercu';
      case '/a-propos/services':
        return 'avantages';
      default:
        return 'apercu';
    }
  };

  useEffect(() => {
    // If not on home page, make SubNavigation visible by default
    if (!isHomePage) {
      setIsVisible(true);
      // Set active section based on current route
      setActiveSection(getActiveSectionFromRoute(location.pathname));
      return;
    }

    // Only add scroll listener on home page
    const handleScroll = () => {
      setIsVisible(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage, location.pathname]);

  useEffect(() => {
    // Handle active section detection only on home page
    if (!isHomePage) return;

    const observerOptions = {
      rootMargin: '-100px 0px -60% 0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    // Observe all sections
    baseSections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [isHomePage]);

  const navigateToPage = (sectionId: string) => {
    switch (sectionId) {
      case 'apercu':
        navigate('/a-propos');
        break;
      case 'galerie':
        navigate('/galerie');
        break;
      case 'avantages': // services
        navigate('/a-propos/services');
        break;
      case 'chambres':
        navigate('/chambres');
        break;
      case 'contact':
        navigate('/contact');
        break;
      default:
        break;
    }
  };

  return (
    <div className={`fixed top-[54px] left-0 right-0 z-40 transition-all duration-300 ${
      isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    } hidden lg:block`}>
      <div className="w-full mx-auto px-4 border-black" style={{ backgroundColor: 'rgb(250, 248, 245)', borderBottomWidth: '0.8px' }}>
        <nav className="flex items-center justify-center w-full" style={{fontFamily: 'Noto Serif HK, serif'}}>
          <div className="flex items-center">
            <span className="block text-hotel-dark font-medium py-3 pr-6" style={{fontFamily: 'Noto Serif HK, serif'}}>{t('brand.name')}</span>
            <div className="w-px h-6 bg-hotel-dark opacity-30 mr-6"></div>
          </div>
          <div className="flex space-x-7" style={{fontFamily: 'Noto Serif HK, serif'}}>
            {baseSections.map((section, index) => (
              <button
                key={section.id}
                onClick={() => navigateToPage(section.id)}
                className={`relative block py-3 text-[15px] leading-5 font-medium transition-colors hover:text-hotel-gold ${
                  activeSection === section.id ? 'text-[#A3855F]' : 'text-hotel-dark'
                }`}
                style={lang === 'AR' && index === 0 ? { margin: '0 12px 0 28px' } : {}}
              >
                {t(section.key)}
                {activeSection === section.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#A3855F]"></div>
                )}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
