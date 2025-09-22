import { useEffect, useState } from 'react';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import SubNavigation from "../components/SubNavigation";
import Footer from "../components/Footer";
import { saveContactSubmission } from "../lib/firebaseUtils";
import { trackContactSubmission } from "../lib/analytics";
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';

export default function Contact() {
  const { t, lang } = useI18n();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleMenuToggle = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSidebarClose = () => {
    setIsSidebarOpen(false);
  };

  // Scroll reveal animations for Contact page
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target as HTMLElement;
        if (!entry.isIntersecting) return;
        const val = el.getAttribute('data-reveal') || 'y';
        const apply = () => {
          el.style.transition = 'transform 1100ms cubic-bezier(0.2, 0.6, 0, 1), opacity 900ms ease';
          if (val === 'x-left' || val === 'x-right') el.style.transform = 'translateX(0px)';
          else el.style.transform = 'translateY(0px)';
          el.style.opacity = '1';
          observer.unobserve(el);
        };
        requestAnimationFrame(apply);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

    els.forEach((el) => {
      const val = el.getAttribute('data-reveal') || 'y';
      el.style.opacity = '0';
      if (val === 'x-left') el.style.transform = 'translateX(-36px)';
      else if (val === 'x-right') el.style.transform = 'translateX(36px)';
      else el.style.transform = 'translateY(24px)';
      // Ensure transition is applied after initial styles
      el.style.transition = 'none';
      requestAnimationFrame(() => { el.style.transition = ''; });
      el.style.willChange = 'transform, opacity';
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Prefill message from URL param if present
  useEffect(() => {
    const msg = searchParams.get('message');
    if (msg) {
      setFormData(prev => ({ ...prev, message: msg }));
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch('https://contact-form-server-2vn4.onrender.com/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
        }),
      });

      let data: any = null;
      try {
        data = await response.json();
      } catch (err) {
        console.error('Failed to parse JSON response');
      }

      if (!response.ok || !data || data.success !== true) {
        const msg = (data && data.message) ? data.message : `Request failed with status ${response.status}`;
        throw new Error(msg);
      }

      try {
        await saveContactSubmission({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
        });
      } catch (e) {
        console.warn('Saved email to server but failed to log to Firestore', e);
      }

      try { trackContactSubmission('email'); } catch {}

      setSubmitStatus('success');
      setFormData({ name: '', email: '', phone: '', message: '' });
      setTimeout(() => setSubmitStatus('idle'), 5000);
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus('idle'), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-hotel-cream">
      <Header onMenuToggle={handleMenuToggle} isMenuOpen={isSidebarOpen} />
      <Sidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />
      <SubNavigation />
      
      <main className="pt-24 lg:pt-20" style={{backgroundColor: 'rgba(253, 250, 249, 1)'}}>
        <div className="container mx-auto py-12 max-w-6xl" style={{backgroundColor: 'rgba(253, 250, 249, 1)', padding: '48px 21px'}}>
          {/* Header Section */}
          <div className={`text-center mb-12 ${lang === 'AR' ? 'rtl' : ''}`} data-reveal>
            <h1 className="text-4xl lg:text-5xl font-bold mb-6" style={{fontFamily: 'Noto Serif HK, serif', font: '700 32px/48px "Noto Serif HK", serif', color: 'rgba(6, 17, 43, 1)'}}>
              {t('contact.title')}
            </h1>
            <p className="text-lg max-w-4xl mx-auto leading-relaxed" style={{fontFamily: 'Noto Serif HK, serif'}}>
              <span style={{fontSize: '16px', color: 'rgba(6, 17, 43, 1)'}}>
                {t('contact.subtitle1')}
              </span><br />
              <span style={{fontSize: '16px', color: 'rgba(6, 17, 43, 1)'}}>
                {t('contact.subtitle2')}
              </span>
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12" data-reveal="x-left">
            {/* Contact Information */}
            <div className={`space-y-8 ${lang === 'AR' ? 'rtl' : ''}`} data-reveal>
              <h2 className="text-2xl font-semibold mb-6" style={{fontFamily: 'Noto Serif HK, serif', color: 'rgba(6, 17, 43, 1)'}}>
                {t('contact.information')}
              </h2>

              {/* Phone Numbers */}
              <div className="space-y-4">
                <div className={`flex items-center ${lang === 'AR' ? 'space-x-reverse space-x-3' : 'space-x-3'}`}>
                  <span className="text-2xl">📞</span>
                  <div>
                    <p className="font-medium" style={{color: 'rgba(6, 17, 43, 1)'}}>{t('contact.landline')}</p>
                    <p style={{color: 'rgba(6, 17, 43, 1)'}}>+213 (0) 30 76 18 00</p>
                  </div>
                </div>

                <div className={`flex items-center ${lang === 'AR' ? 'space-x-reverse space-x-3' : 'space-x-3'}`}>
                  <span className="text-2xl">📱</span>
                  <div>
                    <p className="font-medium" style={{color: 'rgba(6, 17, 43, 1)'}}>{t('contact.mobile')}</p>
                    <p style={{color: 'rgba(6, 17, 43, 1)'}}>+213 (0) 563 05 46 30</p>
                  </div>
                </div>

                <div className={`flex items-center ${lang === 'AR' ? 'space-x-reverse space-x-3' : 'space-x-3'}`}>
                  <span className="text-2xl">👤</span>
                  <div>
                    <p className="font-medium" style={{color: 'rgba(6, 17, 43, 1)'}}>{t('contact.management')}</p>
                    <p style={{color: 'rgba(6, 17, 43, 1)'}}>+213 (0) 563 05 46 31</p>
                  </div>
                </div>
              </div>

              {/* Emails */}
              <div className="space-y-3" data-reveal>
                <h3 className="font-medium text-lg" style={{color: 'rgba(6, 17, 43, 1)'}}>{t('contact.emails')}</h3>
                <div className={`space-y-2 ${lang === 'AR' ? 'mr-4' : 'ml-4'}`}>
                  <p style={{color: 'rgba(6, 17, 43, 1)'}}>• reservation@hotel-downtown.com</p>
                  <p style={{color: 'rgba(6, 17, 43, 1)'}}>• direction@hotel-downtown.com</p>
                </div>
              </div>

              {/* Address */}
              <div className="space-y-3" data-reveal>
                <div className={`flex items-start ${lang === 'AR' ? 'space-x-reverse space-x-3' : 'space-x-3'}`}>
                  <span className="text-2xl">📍</span>
                  <div>
                    <p className="font-medium" style={{color: 'rgba(6, 17, 43, 1)'}}>{t('contact.fullAddress')}</p>
                    <p>
                      <span style={{color: 'rgba(6, 17, 43, 1)'}}>
                        {t('brand.name')}
                      </span><br />
                      <span style={{color: 'rgba(6, 17, 43, 1)'}}>
                        Cité Dubai, 19600 El Eulma, Sétif Algérie
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="w-full h-64 rounded-lg overflow-hidden shadow-md" data-reveal>
                    <iframe
                      src="https://www.google.com/maps?q=36.1673873,5.6690955(Downtown%20H%C3%B4tel)&z=18&output=embed"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title={t('brand.name')}
                    />
                  </div>
                  <div className="flex items-center justify-center mt-3">
                    <span className="text-sm">📌</span>
                    <a
                      href="https://goo.gl/maps/MYQRL1EwPvgcpZHo7?g_st=awb"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-hotel-gold hover:text-[#A3855F] transition-colors underline text-sm ${lang === 'AR' ? 'mr-2' : 'ml-2'}`}
                    >
                      {t('contact.openInMaps')}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className={`bg-white shadow-lg ${lang === 'AR' ? 'rtl' : ''}`} data-reveal="x-right" style={{padding: '38px 32px 32px', overflow: 'hidden'}}>
              <h2 className="text-2xl font-semibold mb-6" style={{fontFamily: 'Noto Serif HK, serif', color: 'rgba(6, 17, 43, 1)'}}>
                {t('contact.form')}
              </h2>

              {/* Success/Error Messages */}
              {submitStatus === 'success' && (
                <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-md">
                  <p className="font-medium">✅ {t('contact.success')}</p>
                  <p className="text-sm mt-1">{t('contact.successSub')}</p>
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
                  <p className="font-medium">❌ {t('contact.error')}</p>
                  <p className="text-sm mt-1">{t('contact.errorSub')}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium" style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '10px'}}>
                    {t('contact.fullName')}
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full border border-gray-300 focus:ring-2 focus:ring-[#A3855F] focus:border-transparent transition-colors"
                    style={{fontFamily: 'Noto Serif HK, serif', overflow: 'hidden', padding: '12px 16px', direction: lang === 'AR' ? 'rtl' : 'ltr'}}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium" style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '10px'}}>
                    {t('contact.email')}
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 focus:ring-2 focus:ring-[#A3855F] focus:border-transparent transition-colors"
                    style={{fontFamily: 'Noto Serif HK, serif', overflow: 'hidden', padding: '12px 16px', direction: lang === 'AR' ? 'rtl' : 'ltr'}}
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium" style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '10px'}}>
                    {t('contact.phone')}
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    pattern="[0-9]{9,10}"
                    title="The phone number must contain 9 to 10 digits"
                    className="w-full border border-gray-300 focus:ring-2 focus:ring-[#A3855F] focus:border-transparent transition-colors"
                    style={{fontFamily: 'Noto Serif HK, serif', overflow: 'hidden', padding: '12px 16px', direction: lang === 'AR' ? 'rtl' : 'ltr'}}
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium" style={{color: 'rgba(6, 17, 43, 1)', marginBottom: '10px'}}>
                    {t('contact.message')}
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows={5}
                    className="w-full border border-gray-300 focus:ring-2 focus:ring-[#A3855F] focus:border-transparent transition-colors resize-vertical"
                    style={{fontFamily: 'Noto Serif HK, serif', overflowY: 'auto', padding: '12px 16px 22px', direction: lang === 'AR' ? 'rtl' : 'ltr'}}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full font-medium transition-all duration-300 ${
                    isSubmitting
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : ''
                  }`}
                  style={{
                    fontFamily: 'Noto Serif HK, serif',
                    backgroundColor: isSubmitting ? undefined : 'rgba(255, 255, 255, 1)',
                    color: isSubmitting ? undefined : 'rgba(6, 17, 43, 1)',
                    border: '2px solid rgba(163, 133, 95, 1)',
                    overflow: 'hidden',
                    padding: '12px 24px'
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.backgroundColor = '#A3855F';
                      e.currentTarget.style.color = 'white';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                      e.currentTarget.style.color = 'rgba(6, 17, 43, 1)';
                    }
                  }}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {t('contact.sending')}
                    </span>
                  ) : (
                    t('contact.send')
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
