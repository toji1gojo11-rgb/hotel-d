import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Minus, Plus } from 'lucide-react';
import { useI18n } from '../contexts/I18nContext';

import { useNavigate } from 'react-router-dom';

export default function HeroSection() {
  const [bookingData, setBookingData] = useState({
    checkin: '',
    checkout: '',
    adults: 1,
    enfants: 0
  });

  const [showInputs, setShowInputs] = useState({
    checkin: false,
    checkout: false,
    guests: false
  });

  const dropdownRef = useRef<HTMLDivElement>(null);
  const clientsBoxRef = useRef<HTMLDivElement>(null);

  // Set default dates (today and tomorrow)
  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const navigate = useNavigate();

  // Initialize with current dates
  useEffect(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    setBookingData({
      checkin: formatDate(today),
      checkout: formatDate(tomorrow),
      adults: 1,
      enfants: 0
    });
  }, []);

  const handleFieldClick = (field: string) => {
    setShowInputs(prev => ({
      ...prev,
      [field]: !prev[field as keyof typeof prev]
    }));
  };

  const updateAdults = (increment: boolean) => {
    setBookingData(prev => ({
      ...prev,
      adults: increment ? prev.adults + 1 : Math.max(1, prev.adults - 1)
    }));
  };

  const updateEnfants = (increment: boolean) => {
    setBookingData(prev => ({
      ...prev,
      enfants: increment ? prev.enfants + 1 : Math.max(0, prev.enfants - 1)
    }));
  };

  const getGuestsDisplay = () => {
    return `${bookingData.adults} Adult${bookingData.adults > 1 ? 's' : ''}, ${bookingData.enfants} Enfant${bookingData.enfants > 1 ? 's' : ''}`;
  };

  // Close dropdown when clicking outside or scrolling
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showInputs.guests) {
        const target = event.target as Node;
        const isInsideDropdown = dropdownRef.current?.contains(target);
        const isInsideClientsBox = clientsBoxRef.current?.contains(target);

        if (!isInsideDropdown && !isInsideClientsBox) {
          setShowInputs(prev => ({ ...prev, guests: false }));
        }
      }
    };

    const handleScroll = () => {
      if (showInputs.guests) {
        setShowInputs(prev => ({ ...prev, guests: false }));
      }
    };

    if (showInputs.guests) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', handleScroll);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [showInputs.guests]);

  const { t } = useI18n();
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.55)), url('https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fd3694d6761024eb59269589dbfd323fb')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="container mx-auto px-4 pt-24 pb-16" data-reveal>
        <div className="text-center mb-12">
          <p className="opacity-90 mb-4" style={{color: '#a3855f', font: '600 20px/28px Noto Serif TC, serif'}}>
            {t('hero.tagline')}
          </p>
          <h1 className="text-white mb-4" style={{font: '700 60px/60px Noto Serif TC, serif'}}>
            {t('hero.title')}
          </h1>
        </div>

        {/* Booking Form */}
        <div className="max-w-4xl mx-auto relative" style={{minHeight: '86px'}}>
          <div className="bg-hotel-green bg-opacity-60 overflow-hidden p-3" style={{border: '2.5px solid #a3855f', backdropFilter: 'blur(2px)'}}>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-1.5 lg:gap-1.5">
              {/* Check-in Date */}
              <div className="relative" style={{border: '2.5px solid rgba(163, 133, 95, 1)'}}>
                <div className="relative">
                  {showInputs.checkin ? (
                    <input
                      type="date"
                      value={bookingData.checkin}
                      onChange={(e) => setBookingData({...bookingData, checkin: e.target.value})}
                      onBlur={() => setShowInputs(prev => ({...prev, checkin: false}))}
                      className="w-full bg-white bg-opacity-90 border-none rounded-none px-4 py-3 text-hotel-dark focus:outline-none focus:ring-0"
                      autoFocus
                    />
                  ) : (
                    <div 
                      className="flex flex-row justify-center items-center px-2.5 py-3 cursor-pointer"
                      onClick={() => handleFieldClick('checkin')}
                    >
                      <label className="text-white text-sm font-medium mr-auto">
                        {t('hero.checkin')}
                      </label>
                      <div className="flex items-center ml-auto">
                        <label className="text-white text-sm font-medium">
                          {formatDisplayDate(bookingData.checkin) || '2025-07-28'}
                        </label>
                        <ChevronDown className="ml-1 h-4 w-4 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Check-out Date */}
              <div className="relative" style={{border: '2.5px solid rgba(163, 133, 95, 1)'}}>
                <div className="relative">
                  {showInputs.checkout ? (
                    <input
                      type="date"
                      value={bookingData.checkout}
                      onChange={(e) => setBookingData({...bookingData, checkout: e.target.value})}
                      onBlur={() => setShowInputs(prev => ({...prev, checkout: false}))}
                      className="w-full bg-white bg-opacity-90 border-none rounded-none px-4 py-3 text-hotel-dark focus:outline-none focus:ring-0"
                      autoFocus
                    />
                  ) : (
                    <div 
                      className="flex flex-row justify-center items-center px-2.5 py-3 cursor-pointer"
                      onClick={() => handleFieldClick('checkout')}
                    >
                      <label className="text-white text-sm font-medium mr-auto">
                        {t('hero.checkout')}
                      </label>
                      <div className="flex items-center ml-auto">
                        <label className="text-white text-sm font-medium">
                          {formatDisplayDate(bookingData.checkout) || '2025-07-29'}
                        </label>
                        <ChevronDown className="ml-1 h-4 w-4 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Guests */}
              <div className="relative" style={{border: '2.5px solid rgba(163, 133, 95, 1)'}}>
                <div className="relative">
                  <div
                    ref={clientsBoxRef}
                    className="flex flex-row justify-center items-center cursor-pointer"
                    style={{padding: '12px 9px'}}
                    onClick={() => handleFieldClick('guests')}
                  >
                    <label className="text-white mr-auto" style={{font: '500 14px/20px Noto Serif HK, serif'}}>
                      {t('hero.guests')}
                    </label>
                    <div className="flex items-center ml-auto justify-end">
                      <label className="text-white" style={{font: '500 14px/20px Noto Serif HK, serif'}}>
                        {getGuestsDisplay()}
                      </label>
                      <ChevronDown className="ml-1 h-4 w-4 text-white" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Search Button */}
              <div className="flex items-center justify-center">
                <button
                  className="w-full bg-hotel-gold text-white px-1 transition-colors overflow-hidden hover:bg-opacity-90"
                  style={{font: '500 16.5px "Noto Serif TC", serif', padding: '14px 4px'}}
                  onClick={() => {
                    const params = new URLSearchParams({
                      arrival: bookingData.checkin || '',
                      departure: bookingData.checkout || '',
                      adults: String(bookingData.adults ?? 1),
                      enfants: String(bookingData.enfants ?? 0),
                    });
                    navigate(`/chambres?${params.toString()}`);
                  }}
                >
                  {t('hero.cta')}
                </button>
              </div>
            </div>
          </div>

          {/* Dropdown Popup - Outside the main form border */}
          {showInputs.guests && (
            <div
              ref={dropdownRef}
              className="absolute top-full w-[240px] bg-white shadow-lg z-[70] space-y-4 border border-gray-200"
              style={{left: '63%', transform: 'translateX(-50%)', marginTop: '5px', padding: '5px 16px 8px'}}
            >
              {/* Triangle pointing up */}
              <div className="absolute -top-2 left-4 w-0 h-0 border-l-[8px] border-r-[8px] border-b-[8px] border-l-transparent border-r-transparent border-b-white"></div>

              {/* Adults Counter */}
              <div className="flex items-center justify-between">
                <span className="text-hotel-dark font-medium">{t('rooms.filters.adults')}</span>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => updateAdults(false)}
                    className="w-8 h-8 flex items-center justify-center border border-hotel-dark rounded-sm hover:bg-gray-100 transition-colors"
                  >
                    <Minus className="w-4 h-4 text-hotel-dark" />
                  </button>
                  <span className="text-hotel-dark font-medium min-w-[20px] text-center">
                    {bookingData.adults}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateAdults(true)}
                    className="w-8 h-8 flex items-center justify-center border border-hotel-dark rounded-sm hover:bg-gray-100 transition-colors"
                  >
                    <Plus className="w-4 h-4 text-hotel-dark" />
                  </button>
                </div>
              </div>

              {/* Enfants Counter */}
              <div className="flex items-center justify-between">
                <span className="text-hotel-dark font-medium">{t('rooms.filters.children')}</span>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => updateEnfants(false)}
                    className="w-8 h-8 flex items-center justify-center border border-hotel-dark rounded-sm hover:bg-gray-100 transition-colors"
                  >
                    <Minus className="w-4 h-4 text-hotel-dark" />
                  </button>
                  <span className="text-hotel-dark font-medium min-w-[20px] text-center">
                    {bookingData.enfants}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateEnfants(true)}
                    className="w-8 h-8 flex items-center justify-center border border-hotel-dark rounded-sm hover:bg-gray-100 transition-colors"
                  >
                    <Plus className="w-4 h-4 text-hotel-dark" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
