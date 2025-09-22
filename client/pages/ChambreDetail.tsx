import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import SubNavigation from '../components/SubNavigation';
import Footer from '../components/Footer';
import RoomImageCarousel from '../components/RoomImageCarousel';
import { getRoomById, getRooms, Room } from '../lib/hotelCollections';
import { useI18n } from '../contexts/I18nContext';
import { CheckCircle2, Bed, ShowerHead, Snowflake, Tv, Wifi, Refrigerator, Building2, Briefcase, Package, Baby } from 'lucide-react';

export default function ChambreDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [room, setRoom] = useState<Room | null>(null);
  const [otherRooms, setOtherRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { t, lang } = useI18n();

  const arrival = searchParams.get('arrival') || '';
  const departure = searchParams.get('departure') || '';
  const adults = searchParams.get('adults') || '1';
  const enfants = searchParams.get('enfants') || '0';

  useEffect(() => {
    (async () => {
      try {
        if (!id) return;
        const r = await getRoomById(id);
        setRoom(r);
      } catch (e) {
        console.error('Failed to load room', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Load other rooms (exclude current) for related section
  useEffect(() => {
    (async () => {
      try {
        const all = await getRooms();
        const filtered = all.filter((rm) => rm.id !== id);
        setOtherRooms(filtered);
      } catch (e) {
        console.error('Failed to load related rooms', e);
      }
    })();
  }, [id]);

  // Scroll reveal animations for ChambreDetail
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!els.length) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      els.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = '';
        el.classList.add('is-revealed');
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        const mode = el.getAttribute('data-reveal') || 'y';
        const skipTransform = el.dataset.revealSkipTransform === '1';
        const delayStr = el.dataset.revealDelay;
        const delay = delayStr ? Math.max(0, parseInt(delayStr, 10) || 0) : 0;

        if (delay) {
          el.style.transitionDelay = `${delay}ms`;
        }

        if (!skipTransform) {
          if (el.dataset.revealHasInlineTransition !== '1') {
            el.style.transition = 'transform 1100ms cubic-bezier(0.2, 0.6, 0, 1), opacity 900ms ease';
          }
          if (mode === 'x-left' || mode === 'x-right') {
            el.style.transform = 'translateX(0px)';
          } else {
            el.style.transform = 'translateY(0px)';
          }
        }
        el.style.opacity = '1';
        el.classList.add('is-revealed');
        observer.unobserve(el);

        const cleanupAfter = (delay || 0) + 1300;
        window.setTimeout(() => {
          el.style.willChange = '';
          el.style.transitionDelay = '';
          el.style.transition = '';
          el.style.transform = 'none';
        }, cleanupAfter);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

    els.forEach((el) => {
      if (el.dataset.revealInit === '1') {
        observer.observe(el);
        return;
      }

      const mode = el.getAttribute('data-reveal') || 'y';
      const hadInlineTransform = !!el.style.transform && el.style.transform !== '';
      const computed = window.getComputedStyle(el);
      const hadComputedTransform = computed.transform && computed.transform !== 'none';
      const hasPreexistingTransform = hadInlineTransform || hadComputedTransform;
      const hasInlineTransition = !!el.style.transition && el.style.transition !== '';

      el.dataset.revealInit = '1';
      el.dataset.revealSkipTransform = hasPreexistingTransform ? '1' : '0';
      el.dataset.revealHasInlineTransition = hasInlineTransition ? '1' : '0';

      el.style.opacity = '0';
      if (!hasPreexistingTransform) {
        if (mode === 'x-left') el.style.transform = 'translateX(-36px)';
        else if (mode === 'x-right') el.style.transform = 'translateX(36px)';
        else el.style.transform = 'translateY(24px)';
        el.style.willChange = 'transform, opacity';
        if (!hasInlineTransition) {
          el.style.transition = 'transform 1100ms cubic-bezier(0.2, 0.6, 0, 1), opacity 900ms ease';
        }
      } else {
        el.style.willChange = 'opacity';
      }

      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [loading, room, otherRooms.length]);

  // Related rooms carousel state (3 on desktop, 1 on mobile)
  const [relStartIndex, setRelStartIndex] = useState(0);
  const [relVisibleCount, setRelVisibleCount] = useState(3);
  const [relSlideStyle, setRelSlideStyle] = useState<{ transform: string; opacity: number }>({ transform: 'translateX(0px)', opacity: 1 });

  useEffect(() => {
    const update = () => setRelVisibleCount(window.innerWidth >= 1024 ? 3 : 1);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const runRelSlide = (dir: 'next' | 'prev') => {
    setRelSlideStyle({ transform: dir === 'next' ? 'translateX(-28px)' : 'translateX(28px)', opacity: 0 });
    setTimeout(() => {
      setRelStartIndex((s) => {
        const len = otherRooms.length;
        if (len === 0) return 0;
        return dir === 'next' ? (s + 1) % len : (s - 1 + len) % len;
      });
      setRelSlideStyle({ transform: dir === 'next' ? 'translateX(28px)' : 'translateX(-28px)', opacity: 0 });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setRelSlideStyle({ transform: 'translateX(0px)', opacity: 1 }));
      });
    }, 160);
  };

  const visibleRelatedRooms: Room[] = otherRooms.length <= relVisibleCount
    ? otherRooms
    : Array.from({ length: relVisibleCount }, (_, i) => otherRooms[(relStartIndex + i) % otherRooms.length]);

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

  const paramsStr = `arrival=${encodeURIComponent(arrival)}&departure=${encodeURIComponent(departure)}&adults=${encodeURIComponent(adults)}&enfants=${encodeURIComponent(enfants)}`;

  const handleMenuToggle = () => setIsSidebarOpen(!isSidebarOpen);
  const handleSidebarClose = () => setIsSidebarOpen(false);

  const getMarketingText = (name: string): string | null => {
    const key = (name || '').trim().toLowerCase();
    switch (key) {
      case 'chambre double deluxe':
        return t('rooms.deluxeDesc');
      case 'chambre standard single':
      case 'chambre standard':
        return t('rooms.extra.standard');
      case 'chambre triple':
        return t('rooms.extra.triple');
      case 'chambre standard double':
      case 'chambre twin':
        return t('rooms.extra.twin');
      case 'chambre familiale':
        return t('rooms.extra.family');
      default:
        return null;
    }
  };

  const displayRoomName = (name: string) => (name ? name.replace(/\bchambre\b\s*/ig, '').trim() : '');

  const relatedBgFor = (name: string): string | null => {
    const n = (name || '').toLowerCase();
    if (n.includes('double') && n.includes('deluxe')) {
      return 'https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Fb35f4aa44afc4efbbfee4740f3749b2d';
    }
    if (n.includes('standard') && (n.includes('single') || n.includes('standard single'))) {
      return 'https://cdn.builder.io/o/assets%2F9594538a551145488b546a16911c69ba%2F8a11f03e161643ef921d4aa8d36725a8?alt=media&token=14c13da4-6db6-4d29-9d52-95d481a0f4cc&apiKey=9594538a551145488b546a16911c69ba';
    }
    if (n.includes('triple')) {
      return 'https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F3f6e024574724a55aff852b4c133873a';
    }
    if (n.includes('famil')) {
      return 'https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2Ff7689f40a8cf45ddbc354a24426b6b78';
    }
    if ((n.includes('standard') && n.includes('double')) || n.includes('twin')) {
      return 'https://cdn.builder.io/api/v1/image/assets%2F9594538a551145488b546a16911c69ba%2F7f6aa3cf5ebe484d8b323d4978ed6456';
    }
    return null;
  };

  const featureIcon = (text: string) => {
    const t = text.toLowerCase();
    if (/(lit|king|double|twin|simple)/.test(t)) return <Bed size={26} />;
    if (/(douche|salle de bain|bain)/.test(t)) return <ShowerHead size={26} />;
    if (/(climatisation|chauffage|air)/.test(t)) return <Snowflake size={26} />;
    if (/(tv|télévision|television)/.test(t)) return <Tv size={26} />;
    if (/wi[- ]?fi|wifi/.test(t)) return <Wifi size={26} />;
    if (/(réfrigérateur|refrigerateur|mini-réfrigérateur|mini frigo|frigo)/.test(t)) return <Refrigerator size={26} />;
    if (/balcon/.test(t)) return <Building2 size={26} />;
    if (/bureau/.test(t)) return <Briefcase size={26} />;
    if (/(rangement|bagage|storage)/.test(t)) return <Package size={26} />;
    if (/(bébé|bebe|enfant)/.test(t)) return <Baby size={26} />;
    return <CheckCircle2 size={26} />;
  };

  const fixFeatureText = (s: string) => {
    if (!s) return s;
    return s.replace(/d�+appoint/gi, "d'appoint");
  };

  const translateRoomName = (name: string): string => {
    if (!name) return name;
    const key = name.trim().toLowerCase();

    // Map room names to translation keys
    const roomNameKeys: Record<string, string> = {
      'chambre standard single': 'rooms.menu.standardSingle',
      'chambre standard double': 'rooms.menu.standardDouble',
      'chambre double deluxe': 'rooms.menu.deluxe',
      'chambre triple': 'rooms.menu.triple',
      'chambre familiale': 'rooms.menu.family',
      'chambre twin': 'rooms.menu.standardDouble', // Twin uses same as standard double
    };

    const translationKey = roomNameKeys[key];
    if (translationKey) {
      return t(translationKey);
    }

    // Fallback: if no exact match, try to extract the type part
    if (key.includes('standard') && key.includes('single')) return t('rooms.menu.standardSingle');
    if (key.includes('standard') && key.includes('double')) return t('rooms.menu.standardDouble');
    if (key.includes('deluxe')) return t('rooms.menu.deluxe');
    if (key.includes('triple')) return t('rooms.menu.triple');
    if (key.includes('famil')) return t('rooms.menu.family');

    return name; // Return original if no translation found
  };

  const translateBedType = (bedType: string): string => {
    if (!bedType) return bedType;
    if (lang === 'AR') {
      let translated = bedType;
      const bedRules: Array<[RegExp, string]> = [
        [/\b1\s*King\s*Size\b/gi, 'سرير كينغ سايز واحد'],
        [/\b3\s*lits?\s*simples?\b/gi, '3 أسرة مفردة'],
        [/\b2\s*lits?\s*simples?\b/gi, 'سريرين مفردين'],
        [/\bKing\s*Size\b/gi, 'كينغ سايز'],
        [/\bgrand\s*lit\b/gi, 'سرير كبير'],
        [/\blits?\s*simples?\b/gi, 'أسرة مفردة'],
        [/\b1\s*King\s*\+\s*3\s*simples?\b/gi, 'سرير كينغ سايز + 3 أسرة مفردة'],
      ];
      bedRules.forEach(([re, repl]) => {
        translated = translated.replace(re, repl);
      });
      return translated;
    }
    if (lang === 'EN') {
      let translated = bedType;
      const bedRules: Array<[RegExp, string]> = [
        [/\b1\s*grand\s*lit\b/gi, '1 large bed'],
        [/\b3\s*lits?\s*simples?\b/gi, '3 single beds'],
        [/\b2\s*lits?\s*simples?\b/gi, '2 single beds'],
        [/\bgrand\s*lit\b/gi, 'large bed'],
        [/\blits?\s*simples?\b/gi, 'single beds'],
        [/\b1\s*King\s*\+\s*3\s*simples?\b/gi, '1 King Size + 3 single beds'],
      ];
      bedRules.forEach(([re, repl]) => {
        translated = translated.replace(re, repl);
      });
      return translated;
    }
    return bedType;
  };

  const translateRoomDescription = (description: string): string => {
    if (!description) return description;
    if (lang === 'AR') {
      // Common French room descriptions and their Arabic translations
      const descriptionRules: Array<[RegExp, string]> = [
        [/^Confortable et fonctionnelle, idéale pour un séjour court ou professionnel\.$/gi, 'مريحة وعملية، مثالية للإقامات القصيرة أو المهنية.'],
        [/^Spacieuse et élégamment décorée pour un séjour à deux sous le signe du confort\.$/gi, 'واسعة ومزينة بأناقة للإقامة الثنائية تحت عنوان الراحة.'],
        [/^Pour ceux qui voyagent à deux, avec le confort de lits séparés\.$/gi, 'للذين يسافرون معاً، مع راحة الأسرة المنفصلة.'],
        [/^Idéale pour les familles ou les groupes de trois personnes\.$/gi, 'مثالية للعائلات أو مجموعات من ثلاثة أشخاص.'],
        [/^Spacieuse et chaleureuse, conçue pour accueillir toute la famille\.$/gi, 'واسعة ودافئة، مصممة لاستقبال العائلة بأكملها.'],
        [/^Pensée pour les couples en quête d'intimité et de raffinement\.$/gi, 'مصممة للأزواج الباحثين عن الخصوصية والرقي.'],
      ];

      let translated = description;
      descriptionRules.forEach(([re, repl]) => {
        translated = translated.replace(re, repl);
      });
      return translated;
    }
    if (lang === 'EN') {
      // French to English translations
      const descriptionRules: Array<[RegExp, string]> = [
        [/^Confortable et fonctionnelle, idéale pour un séjour court ou professionnel\.$/gi, 'Comfortable and functional, ideal for short or professional stays.'],
        [/^Spacieuse et élégamment décorée pour un séjour à deux sous le signe du confort\.$/gi, 'Spacious and elegantly decorated for a comfortable stay for two.'],
        [/^Pour ceux qui voyagent à deux, avec le confort de lits séparés\.$/gi, 'For those traveling together, with the comfort of separate beds.'],
        [/^Idéale pour les familles ou les groupes de trois personnes\.$/gi, 'Ideal for families or groups of three people.'],
        [/^Spacieuse et chaleureuse, conçue pour accueillir toute la famille\.$/gi, 'Spacious and warm, designed to accommodate the whole family.'],
        [/^Pensée pour les couples en quête d'intimité et de raffinement\.$/gi, 'Designed for couples seeking intimacy and refinement.'],
      ];

      let translated = description;
      descriptionRules.forEach(([re, repl]) => {
        translated = translated.replace(re, repl);
      });
      return translated;
    }
    return description;
  };

  const translateFeatureText = (s: string) => {
    if (!s) return s;
    const base = fixFeatureText(s);
    if (lang === 'AR') {
      let out = base;
      const arabicRules: Array<[RegExp, string]> = [
        [/\b1\s*lit\s*king\s*size\b/gi, 'سرير كينغ سايز واحد'],
        [/\b3\s*lits?\s*simples?\b/gi, '3 أسرة مفردة'],
        [/\b2\s*lits?\b/gi, 'سريرين'],
        [/\blit\s*king\s*size\b/gi, 'سرير كينغ سايز'],
        [/\bgrand\s*lit\b/gi, 'سرير كبير'],
        [/\blits?\s*simples?\b/gi, 'أسرة منفردة'],
        [/\bsimples?\b/gi, 'منفردين'], // Handle remaining "simples" as standalone word
        [/\bsalle\s*de\s*bain\s*privative\b/gi, 'حمام خاص'],
        [/\bsalle\s*de\s*bain\s*moderne\b/gi, 'حمام عصري'],
        [/\bsalle\s*de\s*bain\b/gi, 'حمام'],
        [/\bdouche\s*à\s*l['']italienne\b/gi, 'دش خاص'],
        [/\bavec\s*douche\b/gi, 'مع دش'],
        [/t[ée]l[ée]vision|\btv\b/gi, 'تلفزيون'],
        [/\bavec\s*chaînes\s*internationales\b/gi, 'مع قنوات دولية'],
        [/\bchaînes\s*internationales\b/gi, 'قنوات دولية'],
        [/(wi[- ]?fi|wifi)\s*haut\s*d[ée]bit/gi, 'واي فاي عالي السرعة'],
        [/(wi[- ]?fi|wifi)\s*(gratuit)?/gi, 'واي فاي مجاني'],
        [/\bclimatisation\s*individuelle\b/gi, 'تكييف فردي'],
        [/\bclimatisation\s*&\s*chauffage\b/gi, 'تكييف وتدفئة'],
        [/climatisation/gi, 'تكييف هواء'],
        [/chauffage/gi, 'تدفئة'],
        [/\bbureau\s*&\s*espace\s*de\s*rangement\b/gi, 'مكتب ومساحة تخزين'],
        [/\bespace\s*de\s*rangement\b/gi, 'مساحة تخزين'],
        [/bureau/gi, 'مكتب'],
        [/\bbalcon\s*priv[ée]\b/gi, 'شرفة خاصة'],
        [/balcon/gi, 'شرفة'],
        [/\bpriv[ée]\b/gi, 'خاصة'], // General rule for privé/privée after other translations
        [/mini[- ]?r[ée]frig[ée]rateur/gi, 'ثلاجة صغيرة'],
        [/r[ée]frig[ée]rateur/gi, 'ثلاجة'],
        [/espace\s*pour\s*lit\s*b[ée]b[ée]/gi, 'مساحة لسرير الطفل'],
        [/lit\s*d['']appoint/gi, 'سرير إضافي'],
        [/douche/gi, 'دش'],
        [/\bavec\b/gi, 'مع'],
        [/\bprivative?\b/gi, 'خاص'],
        [/\bmoderne\b/gi, 'عصري'],
        [/\bindividuelle\b/gi, 'فردي'],
        [/\badapt[ée]?\b/gi, 'مناسبة'], // Handle adapté/adaptée forms
        [/\blit\s*b[ée]b[ée]\s*disponible\s*sur\s*demande\b/gi, 'سرير اطفال متوفر عند الطلب'],
        [/\bou\b/gi, 'او'], // Replace French "ou" with Arabic "او"
      ];
      arabicRules.forEach(([re, repl]) => {
        out = out.replace(re, repl);
      });

      // Specific cleanup for mixed French/Arabic phrases
      out = out.replace(/حمام عصري مع دش à l['']italienne/gi, 'حمام عصري مع دش خاص');
      out = out.replace(/سريرين simples/gi, 'سريرين منفردين');
      out = out.replace(/شرفة privé/gi, 'شرفة خاصة');
      out = out.replace(/مساحة تخزين adapté/gi, 'مساحة تخزين مناسبة');
      out = out.replace(/Lit bébé disponible sur demande/gi, 'سرير اطفال متوفر عند الطلب');
      out = out.replace(/دش à l['']italienne/gi, 'دش خاص');
      out = out.replace(/\s+à l['']italienne/gi, ' خاص'); // Replace any remaining "à l'italienne" with "خاص"
      out = out.replace(/\s+privé\b/gi, ' خاصة'); // Replace any remaining "privé"
      out = out.replace(/\s+adapté\b/gi, ' مناسبة'); // Replace any remaining "adapté"
      out = out.replace(/\s+simples?\b/gi, ' منفردين'); // Replace any remaining "simples"
      out = out.replace(/سرير كينغ سايز واحد \+ 3 أسرة مفردة/gi, 'سرير كينغ سايز واحد + 3 أسرة مفردة');

      return out.replace(/\s+/g, ' ').trim();
    }
    if (lang !== 'EN') return base;
    let out = base;
    const rules: Array<[RegExp, string]> = [
      [/\b1\s*lit\s*king\s*size\b/gi, '1 King Size bed'],
      [/\b3\s*lits?\s*simples?\b/gi, '3 single beds'],
      [/\b2\s*lits?\b/gi, 'Two beds'],
      [/\blit\s*king\s*size\b/gi, 'King Size bed'],
      [/\bgrand\s*lit\b/gi, 'large bed'],
      [/\blits?\s*simples?\b/gi, 'single beds'],
      [/\bsalle\s*de\s*bain\b/gi, 'Bathroom'],
      [/t[ée]l[ée]vision|\btv\b/gi, 'Television'],
      [/(wi[- ]?fi|wifi)\s*(gratuit)?/gi, 'Free Wi‑Fi'],
      [/climatisation/gi, 'Air conditioning'],
      [/chauffage/gi, 'Heating'],
      [/bureau/gi, 'Desk'],
      [/balcon/gi, 'Balcony'],
      [/r[ée]frig[ée]rateur|mini[- ]?r[ée]frig[ée]rateur|frigo/gi, 'Refrigerator'],
      [/espace\s*pour\s*lit\s*b[ée]b[ée]/gi, 'Space for baby bed'],
      [/lit\s*d[’']appoint/gi, 'extra bed'],
    ];
    rules.forEach(([re, repl]) => {
      out = out.replace(re, repl);
    });
    // Specific combined phrase
    out = out.replace(/1 King Size bed \+ 3 single beds/gi, '1 King Size bed + 3 single beds');
    return out.replace(/\s+/g, ' ').trim();
  };

  const BookingSidebar = (
    { room, arrival, departure, adults, enfants, navigate }:
    { room: Room; arrival: string; departure: string; adults: string; enfants: string; navigate: (path: string) => void }
  ) => {
    const [arrivalStr, setArrivalStr] = useState(arrival || '');
    const [departureStr, setDepartureStr] = useState(departure || '');
    const [roomsCount, setRoomsCount] = useState<number>(1);
    const [adultsNum, setAdultsNum] = useState<number>(Number(adults) || 1);
    const [childrenNum, setChildrenNum] = useState<number>(Number(enfants) || 0);

    const toDate = (s: string) => {
      const d = new Date(s); return isNaN(d.getTime()) ? null : d;
    };
    const diffNights = (a: string, d: string) => {
      const da = toDate(a); const dd = toDate(d);
      if (!da || !dd) return 1;
      const ms = dd.getTime() - da.getTime();
      const nights = Math.ceil(ms / (1000 * 60 * 60 * 24));
      return Math.max(1, nights);
    };

    const nights = diffNights(arrivalStr, departureStr);
    const pricePerNight = room.pricePerNight && room.pricePerNight > 0 ? room.pricePerNight : null;
    const total = pricePerNight ? pricePerNight * nights * roomsCount : null;

    const submit = () => {
      // Require dates before proceeding
      if (!arrivalStr || !departureStr) {
        alert(t('booking.selectDates'));
        return;
      }
      const totalPersons = (adultsNum || 1) + (childrenNum || 0);
      const msg = [
        lang === 'EN' ? 'Hello,' : 'Bonjour,',
        lang === 'EN' ? 'I would like to book a room for the following dates:' : 'Je souhaite réserver une chambre pour les dates suivantes :',
        lang === 'EN' ? `- Check-in: ${arrivalStr}` : `- Arrivée : ${arrivalStr}`,
        lang === 'EN' ? `- Check-out: ${departureStr}` : `- Départ : ${departureStr}`,
        lang === 'EN' ? `- Number of guests: ${totalPersons}` : `- Nombre de personnes : ${totalPersons}`,
        lang === 'EN' ? `- Number of rooms: ${roomsCount || 1}` : `- Nombre de Chambres : ${roomsCount || 1}`,
        '',
        lang === 'EN' ? 'Please confirm availability and price.' : 'Merci de me confirmer la disponibilité et le tarif.',
        '',
        lang === 'EN' ? 'Best regards,' : 'Cordialement,'
      ].join('\n  ');
      navigate(`/contact?message=${encodeURIComponent(msg)}`);
    };

    return (
      <div className="p-4 border-2 rounded space-y-3" style={{ borderColor: '#a3855f', background: 'white' }}>
        <div className="space-y-2">
          <label className="block text-sm font-medium" style={{ fontFamily: 'Noto Serif HK, serif', color: '#06112B' }}>{t('hero.checkin')}</label>
          <input type="date" value={arrivalStr} onChange={(e)=>setArrivalStr(e.target.value)} className="w-full border-2 rounded px-3 py-2 focus:outline-none focus:ring-0" style={{ borderColor: '#a3855f' }} />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium" style={{ fontFamily: 'Noto Serif HK, serif', color: '#06112B' }}>{t('hero.checkout')}</label>
          <input type="date" value={departureStr} onChange={(e)=>setDepartureStr(e.target.value)} className="w-full border-2 rounded px-3 py-2 focus:outline-none focus:ring-0" style={{ borderColor: '#a3855f' }} />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium" style={{ fontFamily: 'Noto Serif HK, serif', color: '#06112B' }}>{t('booking.rooms')}</label>
          <select value={roomsCount} onChange={(e)=>setRoomsCount(Number(e.target.value))} className="w-full border-2 rounded px-3 py-2" style={{ borderColor: '#a3855f', background: 'white' }}>
            {[1,2,3,4,5].map(n=> <option key={n} value={n}>{n} {lang==='EN' ? (n>1 ? 'rooms' : 'room') : (n>1 ? 'chambres' : 'chambre')}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="block text-sm font-medium" style={{ fontFamily: 'Noto Serif HK, serif', color: '#06112B' }}>{t('rooms.filters.adults')}</label>
            <select value={adultsNum} onChange={(e)=>setAdultsNum(Number(e.target.value))} className="w-full border-2 rounded px-3 py-2" style={{ borderColor: '#a3855f', background: 'white' }}>
              {Array.from({length:8}).map((_,i)=> <option key={i+1} value={i+1}>{i+1}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium" style={{ fontFamily: 'Noto Serif HK, serif', color: '#06112B' }}>{t('rooms.filters.children')}</label>
            <select value={childrenNum} onChange={(e)=>setChildrenNum(Number(e.target.value))} className="w-full border-2 rounded px-3 py-2" style={{ borderColor: '#a3855f', background: 'white' }}>
              {Array.from({length:7}).map((_,i)=> <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
        </div>
        {total !== null && (
          <div className="mt-2 text-sm text-right" style={{ fontFamily: 'Noto Serif HK, serif', color: '#06112B' }}>
            {t('booking.totalLabel')} ({nights} {nights>1 ? t('booking.nightPlural') : t('booking.nightSingular')}): <span className="font-semibold">{total.toLocaleString('fr-DZ')} DA</span>
          </div>
        )}
        <button type="button" onClick={submit} className="mt-3 w-full bg-[#A3855F] text-white px-4 py-2 rounded hover:bg-[#8f7251]">
          {t('booking.submit')}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-hotel-cream">
      <Header onMenuToggle={handleMenuToggle} isMenuOpen={isSidebarOpen} />
      <Sidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />
      <SubNavigation />

      <main style={{ fontWeight: 400, paddingTop: 80 }}>
        <div className="container mx-auto px-6" style={{ width: '100%', backgroundColor: 'rgba(253, 250, 249, 1)', margin: '0 auto', padding: '0 24px', fontWeight: 400, color: '#06112B' }}>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#A3855F]"></div>
            </div>
          ) : !room ? (
            <div className="text-center py-12">{t('notFound.room')}</div>
          ) : (
            <>
              <div className="mb-6 mt-0 lg:mt-[38px]" data-reveal>
                <div className="bg-white rounded-lg shadow overflow-hidden" style={{ backgroundColor: 'rgb(255, 255, 255)', borderRadius: '8px', boxShadow: 'rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.1) 0px 1px 2px -1px' }}>
                  <RoomImageCarousel images={room.images} alt={room.name} />
                </div>
              </div>

              <div className={`bg-white rounded-lg shadow p-6 ${lang === 'AR' ? 'rtl' : ''}`} data-reveal style={{ backgroundColor: 'rgb(255, 255, 255)', borderRadius: '8px', boxShadow: 'rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 1px 3px 0px, rgba(0, 0, 0, 0.1) 0px 1px 2px -1px' }}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-reveal="x-left">
                  {/* Left: Room details */}
                  <div className="lg:col-span-2" data-reveal style={{ fontFamily: 'Noto Serif HK, serif' }}>
                    <div className={`flex items-start ${lang === 'AR' ? 'justify-between' : 'justify-between'} gap-3`}>
                      <h2 className="text-xl font-semibold" style={{ fontFamily: 'Noto Serif HK, serif' }}>{translateRoomName(room.name || '')}</h2>
                      {priceLabel(room) && (
                        <span className="px-2 py-1 text-xs rounded-full bg-[#A3855F] text-white whitespace-nowrap">{priceLabel(room)}</span>
                      )}
                    </div>
                    {room.size && (
                      <p className="mt-2 text-sm">{t('room.sizeLabel')}: {room.size}</p>
                    )}
                    {room.bedType && (
                      <p className="mt-1 text-sm" style={{ fontSize: '16px' }}>{t('room.beddingLabel')}: {translateBedType(room.bedType)}</p>
                    )}
                    {room.description && (
                      <p className="mt-4 text-sm" style={{ fontFamily: 'Noto Serif HK, serif', fontWeight: 500, lineHeight: '25px', fontSize: '16px' }}>{translateRoomDescription(room.description)}</p>
                    )}
                    {getMarketingText(room.name || '') && (
                      <div className="font-normal" style={{ lineHeight: '25px', fontSize: '16px', marginTop: '16px' }}>
                        {getMarketingText(room.name || '')}
                      </div>
                    )}
                    {room.features?.length ? (
                      <ul className="text-sm mt-4 space-y-2">
                        {room.features.map((f, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-0.5 text-hotel-gold" aria-hidden>
                          {featureIcon(f)}
                        </span>
                        <span className="block" style={{ margin: 'auto 0', fontSize: '16px' }}>{translateFeatureText(f)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="mt-6">
                      <Link to={`/chambres?${paramsStr}`} className="px-4 py-2 border rounded inline-block">{t('rooms.backToList')}</Link>
                    </div>
                  </div>

                  {/* Right: Booking sidebar */}
                  <div className="lg:col-span-1" data-reveal="x-right">
                    {/* Price or contact text */}
                    <div className="mb-4 p-4 border-2 rounded" style={{ borderColor: '#a3855f' }}>
                      {room.pricePerNight && room.pricePerNight > 0 ? (
                        <div className="text-center">
                          <div className="text-2xl font-semibold" style={{ fontFamily: 'Noto Serif HK, serif', color: '#06112B' }}>
                            {room.pricePerNight.toLocaleString('fr-DZ')} DA
                          </div>
                          <div className="text-sm opacity-80" style={{ fontFamily: 'Noto Serif HK, serif' }}>{t('room.perNight')}</div>
                        </div>
                      ) : (
                        <div className="text-center text-sm" style={{ fontFamily: 'Noto Serif HK, serif', color: '#06112B' }}>
                          {t('room.contactForInfo')}
                        </div>
                      )}
                    </div>

                    {/* Booking form (light theme) */}
                    <BookingSidebar room={room} arrival={arrival} departure={departure} adults={adults} enfants={enfants} navigate={navigate} />
                  </div>
                </div>
              </div>

              {otherRooms.length > 0 && (
                <section id="related-chambres" className="mt-5" style={{ padding: '40px 0 52px' }}>
                  <div className="text-center mb-6 js-reveal js-reveal-up" style={{
                    transitionDuration: '1.4s',
                    transitionTimingFunction: 'cubic-bezier(0.2, 0.6, 0, 1)',
                    transitionProperty: 'opacity, transform, filter',
                    willChange: 'opacity, transform, filter',
                    transitionDelay: '0.2s'
                  }}>
                    <h2 data-reveal data-reveal-delay="40" style={{ color: 'rgba(6, 17, 43, 1)', marginBottom: '12px', font: '700 28px/36px Noto Serif HK, serif' }}>
                      {t('section.roomsShort')}
                    </h2>
                    <p data-reveal data-reveal-delay="140" style={{ color: 'rgba(6, 17, 43, 1)', fontWeight: 400, opacity: 0.8, fontFamily: 'Noto Serif HK, serif', margin: '0 auto' }}>
                      {t('rooms.relatedDesc')}
                    </p>
                  </div>
                  <div className="relative">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 ml-[46px] mr-[82px] lg:mr-[82px] js-reveal js-reveal-left" style={{ gap: '112px', margin: '0 82px 0 46px', transition: 'transform 260ms cubic-bezier(0.2, 0.6, 0, 1), opacity 220ms ease', transform: relSlideStyle.transform as any, opacity: relSlideStyle.opacity as any, transitionDuration: '1.2s', transitionTimingFunction: 'cubic-bezier(0.2, 0.6, 0, 1)', transitionDelay: '0.3s' }}>
                      {visibleRelatedRooms.map((rm, i) => {
                        const detailUrl = `/chambre/${rm.id}?arrival=${encodeURIComponent(arrival)}&departure=${encodeURIComponent(departure)}&adults=${encodeURIComponent(adults)}&enfants=${encodeURIComponent(enfants)}`;
                        return (
                          <Link key={rm.id} to={detailUrl} className="block">
                            <div className="bg-hotel-cream hover:shadow-lg transition-shadow flex flex-col h-full group relative overflow-visible" data-reveal data-reveal-delay={`${i * 100}`} style={{ height: '446px', maxWidth: '312px' }}>
                              <div
                                aria-hidden
                                className="absolute inset-0 pointer-events-none transition-transform duration-500 ease-out group-hover:scale-105"
                                style={{
                                  backgroundImage: `url("${relatedBgFor(rm.name || '') || ''}")`,
                                  backgroundRepeat: 'no-repeat',
                                  backgroundPosition: 'center',
                                  backgroundSize: 'cover',
                                  willChange: 'transform'
                                }}
                              />
                              <div
                                  aria-hidden
                                  className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 transition-transform duration-500 ease-out group-hover:scale-105"
                                  style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.4))', zIndex: 9, willChange: 'opacity, transform' }}
                                />
                              <h3 className="text-xl font-semibold mb-3 absolute top-0 left-0 z-20 bg-[#a3855f] text-white group-hover:bg-[rgba(30,80,77,0.75)] group-hover:text-white ml-0" style={{ position: 'absolute', left: 0, top: 0, zIndex: 20, width: 'auto', marginTop: '26px', marginBottom: '12px', marginLeft: 'calc(70% - 48px)', padding: ((rm.name || '').toLowerCase().includes('triple')) ? '8px 92px 8px 10px' : ((rm.name || '').toLowerCase().includes('famil')) ? '8px 64px 8px 10px' : '8px 38px 8px 8px', font: '600 20px/28px \"Noto Serif HK\", serif', whiteSpace: 'nowrap' }}>
                                {displayRoomName(rm.name || '')}
                              </h3>
                              <p className="z-10 text-white opacity-0 translate-y-3 absolute left-6 right-6 bottom-4 group-hover:opacity-100 group-hover:translate-y-0 mb-4 transition-all duration-300" style={{ fontFamily: 'Noto Serif HK, serif' }}>
                                {(lang === 'EN' || lang === 'AR') ? (getMarketingText(rm.name || '') || rm.description) : rm.description}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      aria-label={t('carousel.prev')}
                      onClick={() => runRelSlide('prev')}
                      className="flex items-center justify-center absolute left-[-12px] top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white"
                      style={{ boxShadow: 'rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.3) 0px 1px 4px 0px, rgba(0, 0, 0, 0.3) 0px 1px 2px -1px' }}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      aria-label={t('carousel.next')}
                      onClick={() => runRelSlide('next')}
                      className="flex items-center justify-center absolute right-[-12px] top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white"
                      style={{ boxShadow: 'rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.3) 0px 1px 4px 0px, rgba(0, 0, 0, 0.3) 0px 1px 2px -1px' }}
                    >
                      ›
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
