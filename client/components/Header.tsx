import { useState, useEffect } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';
import { getRooms } from '../lib/hotelCollections';

interface HeaderProps {
  onMenuToggle: () => void;
  isMenuOpen: boolean;
}

export default function Header({ onMenuToggle, isMenuOpen }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const { lang, setLang, t } = useI18n();
  const location = useLocation();

  // Check if we're on home page
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    // If not on home page, force header to be in "scrolled" state
    if (!isHomePage) {
      setIsScrolled(true);
      return;
    }

    // Only add scroll listener on home page
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  const languages = [
    { code: 'FR', name: 'Français' },
    { code: 'EN', name: 'English' },
    { code: 'AR', name: 'العربية' }
  ] as const;

  const [chambresOpen, setChambresOpen] = useState(false);
  const [aproposOpen, setAproposOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;
  const startsWith = (prefix: string) => location.pathname.startsWith(prefix);

  const [roomIds, setRoomIds] = useState<Record<string, string>>({});
  useEffect(() => {
    (async () => {
      try {
        const rooms = await getRooms();
        const map: Record<string, string> = {};
        rooms.forEach((r) => {
          const n = (r.name || '').toLowerCase();
          if (!map['double-de-luxe'] && (n.includes('double de luxe') || n.includes('double deluxe'))) map['double-de-luxe'] = r.id!;
          if (!map['familiale'] && n.includes('famil')) map['familiale'] = r.id!;
          if (!map['triple'] && n.includes('triple')) map['triple'] = r.id!;
          if (!map['standard-double'] && (n.includes('standard double') || n.includes('twin'))) map['standard-double'] = r.id!;
          if (!map['standard'] && n.includes('standard') && !n.includes('double') && !n.includes('twin')) map['standard'] = r.id!;
        });
        setRoomIds(map);
      } catch (e) {
        console.error('Failed to load rooms', e);
      }
    })();
  }, []);

  return (
    <header className={`fixed left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled
        ? 'bg-hotel-gold shadow-lg border-t border-b border-hotel-dark border-opacity-20 top-0'
        : 'bg-transparent top-2.5'
    }`} style={{
      marginTop: isScrolled ? '0px' : '7px',
      marginBottom: isScrolled ? '0px' : '7px'
    }}>
      <div className="container mx-auto px-7">
        <div className="flex items-center justify-between h-[54px]">
          {/* Left side - Burger menu (mobile) and navigation (desktop) */}
          <div className="flex items-center">
            {/* Mobile menu button */}
            <button
              onClick={onMenuToggle}
              className="py-2 pr-2 pl-0 text-white hover:text-hotel-cream transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} className="mr-2" />}
            </button>

            {/* Desktop navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              <div
                className="relative group"
                onMouseEnter={() => setChambresOpen(true)}
                onMouseLeave={() => setChambresOpen(false)}
              >
                <button
                  className={`flex items-center transition-colors ${startsWith('/chambres') ? 'text-hotel-cream' : 'text-white hover:text-hotel-cream'}`}
                  onClick={() => setChambresOpen((o) => !o)}
                  style={lang === 'AR' ? { padding: '0 23px 0 10px' } : {}}
                >
                  <span style={{fontFamily: 'Noto Serif HK, serif'}}>{t('nav.rooms')}</span>
                  <ChevronDown size={16} style={{margin: '3px 0 0 4px'}} />
                </button>
                <div className={`absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-md transition-all duration-200 ${chambresOpen ? 'opacity-100 visible' : 'opacity-0 invisible'} group-hover:opacity-100 group-hover:visible`}>
                  <div className="py-2">
                    <Link to={roomIds['standard'] ? `/chambre/${roomIds['standard']}` : '/chambres/standard'} className={`block px-4 py-2 transition-colors ${isActive('/chambres/standard') ? 'bg-[rgb(237,229,216)] text-hotel-dark font-medium' : 'text-hotel-dark hover:bg-[rgb(237,229,216)]'}`}>{t('rooms.menu.standardSingle')}</Link>
                    <Link to={roomIds['standard-double'] ? `/chambre/${roomIds['standard-double']}` : '/chambres/standard-double'} className={`block px-4 py-2 transition-colors ${isActive('/chambres/standard-double') ? 'bg-[rgb(237,229,216)] text-hotel-dark font-medium' : 'text-hotel-dark hover:bg-[rgb(237,229,216)]'}`}>{t('rooms.menu.standardDouble')}</Link>
                    <Link to={roomIds['double-de-luxe'] ? `/chambre/${roomIds['double-de-luxe']}` : '/chambres/double-de-luxe'} className={`block px-4 py-2 transition-colors ${isActive('/chambres/double-de-luxe') ? 'bg-[rgb(237,229,216)] text-hotel-dark font-medium' : 'text-hotel-dark hover:bg-[rgb(237,229,216)]'}`}>{t('rooms.menu.deluxe')}</Link>
                    <Link to={roomIds['triple'] ? `/chambre/${roomIds['triple']}` : '/chambres/triple'} className={`block px-4 py-2 transition-colors ${isActive('/chambres/triple') ? 'bg-[rgb(237,229,216)] text-hotel-dark font-medium' : 'text-hotel-dark hover:bg-[rgb(237,229,216)]'}`}>{t('rooms.menu.triple')}</Link>
                    <Link to={roomIds['familiale'] ? `/chambre/${roomIds['familiale']}` : '/chambres/familiale'} className={`block px-4 py-2 transition-colors ${isActive('/chambres/familiale') ? 'bg-[rgb(237,229,216)] text-hotel-dark font-medium' : 'text-hotel-dark hover:bg-[rgb(237,229,216)]'}`}>{t('rooms.menu.family')}</Link>
                  </div>
                </div>
              </div>
              
              <div
                className="relative group"
                onMouseEnter={() => setAproposOpen(true)}
                onMouseLeave={() => setAproposOpen(false)}
              >
                <button
                  className={`flex items-center transition-colors ${startsWith('/a-propos') ? 'text-hotel-cream' : 'text-white hover:text-hotel-cream'}`}
                  onClick={() => setAproposOpen((o) => !o)}
                >
                  <span style={{fontFamily: 'Noto Serif HK, serif'}}>{t('nav.about')}</span>
                  <ChevronDown size={16} style={{margin: '3px 0 0 4px'}} />
                </button>
                <div className={`absolute top-full left-0 mt-2 w-32 bg-white shadow-lg rounded-md transition-all duration-200 ${aproposOpen ? 'opacity-100 visible' : 'opacity-0 invisible'} group-hover:opacity-100 group-hover:visible`}>
                  <div className="py-2">
                    <Link to="/a-propos/hotel" className={`block px-4 py-2 transition-colors ${isActive('/a-propos/hotel') ? 'bg-[rgb(237,229,216)] text-hotel-dark font-medium' : 'text-hotel-dark hover:bg-[rgb(237,229,216)]'}`}>{t('nav.hotel')}</Link>
                    <Link to="/a-propos/services" className={`block px-4 py-2 transition-colors ${isActive('/a-propos/services') ? 'bg-[rgb(237,229,216)] text-hotel-dark font-medium' : 'text-hotel-dark hover:bg-[rgb(237,229,216)]'}`}>{t('nav.services')}</Link>
                  </div>
                </div>
              </div>
            </nav>
          </div>

          {/* Center - Logo */}
          <div className="flex-1 flex justify-start lg:justify-center">
            <Link to="/">
              <img
                src={isScrolled
                  ? "https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/logo-main-2-7d1ee4?format=webp&width=800"
                  : "https://cdn.builder.io/api/v1/assets/9594538a551145488b546a16911c69ba/logo-main-1-8e1fd0?format=webp&width=800"
                }
                alt="Downtown Hotel"
                className="h-[30px] lg:h-8 w-auto object-contain transition-all duration-300"
              />
            </Link>
          </div>

          {/* Right side - Contact and buttons */}
          <div className="flex items-center space-x-4">
            {/* Phone number (hidden on mobile) */}
            <div className="hidden lg:block text-white" style={{font: '400 14px/20px Noto Serif HK, serif', ...(lang === 'AR' && { paddingLeft: '20px' })}}>
              TEL: 0563 05 46 30
            </div>

            {/* Language selector */}
            <div className="relative group">
              <button className="flex items-center text-white hover:text-hotel-cream transition-colors">
                <span style={{font: '500 14px/20px Noto Serif HK, serif'}}>{lang}</span>
                <ChevronDown size={14} style={{margin: '3px 0 0 4px'}} />
              </button>
              <div className="absolute top-full right-0 mt-2 w-24 bg-white shadow-lg rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="py-1">
                  {languages.filter(l => l.code !== lang).map((opt) => (
                    <button
                      key={opt.code}
                      onClick={() => setLang(opt.code)}
                      className="block w-full text-left px-3 py-1 text-sm text-hotel-dark hover:bg-[rgb(237,229,216)] transition-colors"
                    >
                      {opt.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Reserve button */}
            <Link to="/chambres" className={`px-4 py-2 rounded transition-all duration-300 ${
              isScrolled
                ? 'bg-hotel-dark text-white hover:bg-opacity-90'
                : 'bg-hotel-gold text-white hover:bg-opacity-90'
            }`} style={{font: '500 14px/20px Noto Serif HK, serif'}}>
              {t('nav.reserve')}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
