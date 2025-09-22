import { useEffect, useMemo, useRef, useState } from 'react';

interface Props {
  images: string[] | undefined;
  alt: string;
  intervalMs?: number;
}

import { useI18n } from '../contexts/I18nContext';

export default function RoomImageCarousel({ images, alt, intervalMs = 3000 }: Props) {
  const imgs = useMemo(() => (images && images.length > 0 ? images : []), [images]);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [pausedUntil, setPausedUntil] = useState<number>(0);
  const timerRef = useRef<number | null>(null);

  // Responsive aspect ratio: 30% taller on mobile/tablet
  const [isDesktop, setIsDesktop] = useState(true);
  useEffect(() => {
    const update = () => setIsDesktop(window.innerWidth >= 1024);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const aspect = isDesktop ? '16 / 6.12' : '16 / 9.945';
  const { t } = useI18n();

  useEffect(() => {
    // Autoplay disabled: ensure no interval is running
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [imgs.length]);

  const pauseAuto = () => setPausedUntil(Date.now() + 4000);

  const goNext = () => {
    if (imgs.length <= 1) return;
    pauseAuto();
    setIndex((prev) => {
      let next = prev + 1;
      if (next >= imgs.length) next = 0; // wrap to first
      return next;
    });
  };

  const goPrev = () => {
    if (imgs.length <= 1) return;
    pauseAuto();
    setIndex((prev) => {
      let next = prev - 1;
      if (next < 0) next = imgs.length - 1; // wrap to last
      return next;
    });
  };

  if (imgs.length === 0) {
    return <div className="bg-gray-100" style={{ aspectRatio: aspect }} />;
  }

  if (imgs.length === 1) {
    return (
      <div className="bg-gray-100" style={{ aspectRatio: aspect }}>
        <img src={imgs[0]} alt={alt} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div className="bg-gray-100 overflow-hidden relative" style={{ aspectRatio: aspect, backgroundColor: 'rgb(243, 244, 246)', overflowX: 'hidden', overflowY: 'hidden', position: 'relative' }}>
      <div
        className="h-full w-full flex"
        style={{
          width: `${imgs.length * 100}%`,
          transform: `translateX(-${index * (100 / imgs.length)}%)`,
          transition: 'transform 700ms ease-in-out',
        }}
      >
        {imgs.map((src, i) => (
          <div key={i} className="h-full" style={{ width: `${100 / imgs.length}%` }}>
            <img src={src} alt={`${alt} ${i + 1}`} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>

      {/* Controls */}
      <button
        type="button"
        aria-label={t('carousel.prev')}
        onClick={(e) => { e.stopPropagation(); goPrev(); }}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path fillRule="evenodd" d="M15.53 3.97a.75.75 0 010 1.06L9.56 11l5.97 5.97a.75.75 0 11-1.06 1.06l-6.5-6.5a.75.75 0 010-1.06l6.5-6.5a.75.75 0 011.06 0z" clipRule="evenodd" />
        </svg>
      </button>
      <button
        type="button"
        aria-label={t('carousel.next')}
        onClick={(e) => { e.stopPropagation(); goNext(); }}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path fillRule="evenodd" d="M8.47 20.03a.75.75 0 010-1.06L14.44 13 8.47 7.03a.75.75 0 111.06-1.06l6.5 6.5a.75.75 0 010 1.06l-6.5 6.5a.75.75 0 01-1.06 0z" clipRule="evenodd" />
        </svg>
      </button>

      {/* Indicators */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
        {imgs.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 w-1.5 rounded-full ${i === index ? 'bg-white' : 'bg-white/50'}`}
          />
        ))}
      </div>
    </div>
  );
}
