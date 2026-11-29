// src/pages/Home.jsx
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { foodService } from '../services/foodService.old';
import { contactService } from '../services/contactService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useContent } from '../context/ContentContext';
import { useLanguage } from '../context/LanguageContext';
import { pick, localizeDeep } from '../utils/localize';
import { useTodayAvailability } from '../hooks/useTodayAvailability';
import FoodCard from '../components/FoodCard';
import RoomCard from '../components/RoomCard';
import SmartLink from '../components/SmartLink';
import AboutSection from '../components/AboutSection';
import { LoadingState, EmptyState } from '../components/StateViews';
import { ChevronLeftIcon, ChevronRightIcon, SparklesIcon } from '@heroicons/react/24/outline';

/*
 * Shared page wrapper: same max width + side padding for every section,
 * so nothing stretches too wide on big desktops or touches the edge on phones.
 */
const WRAP = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';

/* Shared text sizes (mobile -> laptop -> large desktop) */
const H2 = 'text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 dark:text-white';
const EYEBROW = 'text-xs sm:text-sm font-black uppercase tracking-wider';
const BODY = 'text-sm sm:text-base lg:text-lg leading-relaxed';

/* Shared form input style (16px on mobile so iOS does not zoom in on focus) */
const INPUT =
  'w-full px-4 py-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 dark:text-white text-base sm:text-sm lg:text-base';

const Home = () => {
  const { content } = useContent();
  const { language } = useLanguage();
  const tr = (value) => pick(value, language); // text in the visitor's language
  const slides = content.hero?.slides || [];
  const cats = content.categories || {};
  const categoryItems = cats.items || [];
  const groups = content.groups || {};
  const events = content.events || {};
  const rooms = content.rooms || {};
  const roomItems = (rooms.items || []).slice(0, 3);
  // Availability is looked up by the English room name (that is what the booking system stores)
  const roomKey = (r) => pick(r.name, 'en');
  const roomAvailability = useTodayAvailability(roomItems.map(roomKey).filter(Boolean));
  const about = content.about || {};
  const gallery = content.gallery || {};
  const galleryImages = gallery.images || [];

  const [featured, setFeatured] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSending, setIsSending] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await foodService.getFeatured();
        const items = res?.data || res || [];
        setFeatured(Array.isArray(items) ? items : []);
      } catch (err) {
        console.error('Failed to load featured:', err);
        setFeatured([]);
      } finally {
        setFeaturedLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const slideCount = slides.length;

  useEffect(() => {
    if (slideCount < 2) return undefined;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev >= slideCount - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [slideCount]);

  useEffect(() => {
    if (currentSlide >= slideCount && slideCount > 0) setCurrentSlide(0);
  }, [slideCount, currentSlide]);

  const prevSlide = () => {
    if (!slideCount) return;
    setCurrentSlide((prev) => (prev <= 0 ? slideCount - 1 : prev - 1));
  };
  const nextSlide = () => {
    if (!slideCount) return;
    setCurrentSlide((prev) => (prev >= slideCount - 1 ? 0 : prev + 1));
  };

  const openDish = (food) => navigate(`/menu?dish=${encodeURIComponent(pick(food.name, 'en'))}`);

  const handleAddToCart = (e, food) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    addToCart(food);
    navigate('/checkout');
  };

  const handleContactChange = (field) => (e) =>
    setContactForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (isSending) return;

    setIsSending(true);
    try {
      const saved = await contactService.send({
        name: contactForm.name.trim(),
        email: contactForm.email.trim(),
        message: contactForm.message.trim(),
        read: false
      });
      toast.success(
        saved?.emailSent === false
          ? 'Message received. We will reply soon.'
          : 'Message sent! We will reply to your email.'
      );
      setContactForm({ name: '', email: '', message: '' });
    } catch (error) {
      console.error('Contact form error:', error);
      toast.error(
        error.response?.data?.message ||
          'Could not send your message. Please check your connection and try again.'
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      {/* Ken Burns zoom (kept OUTSIDE the spaced container so it does not push the hero down) */}
      <style>{`
        @keyframes kenBurns {
          0% { transform: scale(1); }
          50% { transform: scale(1.08); }
          100% { transform: scale(1); }
        }
        .animate-ken-burns { animation: kenBurns 8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .animate-ken-burns { animation: none; }
        }
      `}</style>

    <div className="w-full overflow-x-hidden space-y-10 sm:space-y-14 lg:space-y-16 pt-2 sm:pt-3 pb-16 lg:pb-24 animate-in fade-in duration-700">

      {/* 1. Hero Carousel */}
      <div className={WRAP}>
        {/* Height scales with the screen: 340px minimum on phones, up to 680px on big monitors */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-2xl h-[clamp(640px,58svh,680px)] group bg-black">

          <Link to="/" className="absolute top-3 left-3 sm:top-5 sm:left-5 lg:top-6 lg:left-6 z-30 transition-transform hover:scale-105">
            <img
              src="/images/habesha-logo.png"
              alt="Habesha Restaurant Logo"
              className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 object-contain drop-shadow-2xl"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/home.jpg';
              }}
            />
          </Link>

          {slides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 overflow-hidden ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
            >
              {slide.image && (
                <img
                  src={slide.image}
                  alt={tr(slide.title)}
                  className="w-full h-full object-cover object-center animate-ken-burns"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30 pointer-events-none"></div>

              {/* Side padding keeps the text clear of the arrow buttons */}
              <div className="absolute inset-0 flex flex-col items-center justify-center px-12 sm:px-20 lg:px-28 pt-14 pb-12 sm:pt-6 sm:pb-14 text-center z-20">
                <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-2 sm:mb-3 tracking-tight leading-tight drop-shadow-md max-w-4xl">
                  {tr(slide.title)}
                </h2>
                <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-200 mb-5 sm:mb-7 drop-shadow-sm max-w-xl lg:max-w-2xl">
                  {tr(slide.subtitle)}
                </p>

                {tr(slide.btnText) && (
                  <SmartLink
                    to={slide.link}
                    className="px-6 sm:px-8 lg:px-10 py-2.5 sm:py-3 lg:py-3.5 bg-amber-500 hover:bg-amber-600 text-neutral-950 rounded-2xl transition-all font-black shadow-lg shadow-amber-500/20 text-sm lg:text-base relative z-30 cursor-pointer"
                  >
                    {tr(slide.btnText)}
                  </SmartLink>
                )}
              </div>
            </div>
          ))}

          {slideCount > 1 && (
            <>
              <button
                onClick={prevSlide}
                aria-label="Previous slide"
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full p-2 sm:p-3 text-white transition z-30 cursor-pointer min-h-10 min-w-10 flex items-center justify-center"
              >
                <ChevronLeftIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
              <button
                onClick={nextSlide}
                aria-label="Next slide"
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full p-2 sm:p-3 text-white transition z-30 cursor-pointer min-h-10 min-w-10 flex items-center justify-center"
              >
                <ChevronRightIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>

              {/* Slide dots */}
              <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-30">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${i === currentSlide ? 'w-6 bg-amber-500' : 'w-2 bg-white/50 hover:bg-white/80'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* 2. Menu Quick Shortcut Links */}
      <section className={WRAP}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 lg:mb-8 gap-2">
          <div>
            <span className={`${EYEBROW} text-emerald-600 dark:text-emerald-400 flex items-center gap-1`}>
              <SparklesIcon className="h-4 w-4" /> {tr(cats.eyebrow)}
            </span>
            <h2 className={`${H2} mt-1`}>{tr(cats.title)}</h2>
          </div>
          {tr(cats.linkText) && (
            <Link to="/menu" className="text-sm font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 hover:underline">
              {tr(cats.linkText)} &rarr;
            </Link>
          )}
        </div>

        {/* 2 cols phone, 3 cols tablet, 5 cols laptop/desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
          {categoryItems.map((cat, i) => (
            <SmartLink
              key={i}
              to={cat.path}
              className="relative h-32 sm:h-40 lg:h-48 xl:h-56 rounded-2xl overflow-hidden group shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-800"
            >
              {cat.image && (
                <img
                  src={cat.image}
                  alt={tr(cat.name)}
                  className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20 group-hover:from-black/90 group-hover:via-black/50 transition-all duration-300 pointer-events-none"></div>

              <div className="relative h-full p-3 sm:p-4 flex flex-col justify-end items-center text-center z-10">
                <span className="text-white font-extrabold text-sm sm:text-base lg:text-lg tracking-wide drop-shadow-md group-hover:scale-105 transition-transform duration-300">
                  {tr(cat.name)}
                </span>
                {/* Always visible on touch screens, shown on hover on desktop */}
                <span className="text-emerald-400 font-bold text-xs mt-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1">
                  Browse &rarr;
                </span>
              </div>
            </SmartLink>
          ))}
        </div>
      </section>

      {/* 3. Featured Dishes */}
      <section className={WRAP}>
        <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
          <h2 className={`${H2} flex items-center gap-3`}>
            <span className="bg-emerald-600 w-2 h-7 sm:h-8 lg:h-10 rounded-full inline-block shrink-0"></span> Featured Dishes
          </h2>
          <Link to="/menu" className="text-sm lg:text-base text-emerald-600 dark:text-emerald-400 font-bold hover:underline whitespace-nowrap">View All</Link>
        </div>

        {featuredLoading ? (
          <LoadingState />
        ) : featured.length === 0 ? (
          <EmptyState
            title="Featured dishes are coming soon"
            message="Browse our full menu to see everything we serve."
            actionLabel="View Full Menu"
            onAction={() => navigate('/menu')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {featured.map((food) => (
              <div
                key={food._id || food.id}
                role="link"
                tabIndex={0}
                aria-label={`View ${tr(food.name)}`}
                onClick={() => openDish(food)}
                onKeyDown={(e) => { if (e.key === 'Enter') openDish(food); }}
                className="cursor-pointer transition-all md:hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-3xl"
              >
                <FoodCard
                  food={localizeDeep(food, language)}
                  onViewDetails={() => openDish(food)}
                  onAddToCart={(e) => handleAddToCart(e, food)}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Functions & Groups Banner */}
      <section className={WRAP}>
        <div
          className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-cover bg-center shadow-xl px-5 py-10 sm:p-10 lg:p-14 xl:p-16 min-h-[380px] sm:min-h-[420px] lg:min-h-[380px] flex items-center border border-gray-100 dark:border-gray-800"
          style={groups.image ? { backgroundImage: `url('${groups.image}')` } : undefined}
        >
          {/* Dark all over on mobile (text covers the full width), fades to the right on larger screens */}
          <div className="absolute inset-0 bg-black/75 md:bg-transparent md:bg-gradient-to-r md:from-black/90 md:via-black/70 md:to-black/30 pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl lg:max-w-3xl text-white space-y-3 sm:space-y-4">
            <span className="inline-flex items-center gap-1 bg-amber-400/20 text-amber-400 border border-amber-400/30 text-[11px] sm:text-xs font-black tracking-wider px-3 py-1 rounded-full uppercase">
              {tr(groups.badge)}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              {tr(groups.title)}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">{tr(groups.highlight)}</span>
            </h2>
            <p className="text-gray-300 text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl lg:max-w-2xl">{tr(groups.text)}</p>
            {tr(groups.btnText) && (
              <div className="pt-2">
                <SmartLink
                  to={groups.link}
                  className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-black text-sm px-5 sm:px-6 lg:px-8 py-3 lg:py-3.5 rounded-xl transition shadow-lg shadow-amber-500/10 cursor-pointer"
                >
                  <span>{tr(groups.btnText)}</span>
                  <span className="text-base">&rarr;</span>
                </SmartLink>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. Events & Music Banner */}
      <section className={WRAP}>
        <div
          className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-cover bg-center shadow-xl px-5 py-10 sm:p-10 lg:p-14 xl:p-16 min-h-[380px] sm:min-h-[320px] lg:min-h-[380px] flex items-center border border-gray-100 dark:border-gray-800"
          style={events.image ? { backgroundImage: `url('${events.image}')` } : undefined}
        >
          <div className="absolute inset-0 bg-black/75 md:bg-transparent md:bg-gradient-to-r md:from-black/90 md:via-black/70 md:to-black/30 pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl lg:max-w-3xl text-white space-y-3 sm:space-y-4">
            <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] sm:text-xs font-black tracking-wider px-3 py-1 rounded-full uppercase">
              {tr(events.badge)}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              {tr(events.title)} <span className="text-emerald-400">{tr(events.highlight)}</span>
            </h2>
            <p className="text-gray-300 text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl lg:max-w-2xl">{tr(events.text)}</p>
            {tr(events.btnText) && (
              <div className="pt-2">
                <SmartLink
                  to={events.link}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm px-5 sm:px-6 lg:px-8 py-3 lg:py-3.5 rounded-xl transition shadow-lg shadow-emerald-600/10 cursor-pointer"
                >
                  <span>{tr(events.btnText)}</span>
                  <span className="text-base">&rarr;</span>
                </SmartLink>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Rooms */}
      {roomItems.length > 0 && (
        <section id="rooms" className={`${WRAP} scroll-mt-24`}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-2">
            <div>
              <span className={`${EYEBROW} text-amber-600 dark:text-amber-400`}>
                {tr(rooms.eyebrow)}
              </span>
              <h2 className={`${H2} mt-1`}>{tr(rooms.title)}</h2>
            </div>
            {tr(rooms.linkText) && (
              <Link to="/rooms" className="text-sm font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 hover:underline">
                {tr(rooms.linkText)} &rarr;
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {roomItems.map((room, i) => (
              <RoomCard key={i} room={localizeDeep(room, language)} availability={roomAvailability[roomKey(room)]} />
            ))}
          </div>
        </section>
      )}

      {/* 7. About Section */}
      <section id="about" className={`${WRAP} py-2 sm:py-6 scroll-mt-24`}>
        <AboutSection about={localizeDeep(about, language)} />
        <div className="bg-gray-50 dark:bg-gray-800/60 rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-12 border border-gray-100 dark:border-gray-700/50 space-y-3 mt-6">
          <span className={`${EYEBROW} text-amber-600 dark:text-amber-400`}>{tr(about.eyebrow)}</span>
          <h2 className={H2}>{tr(about.title)}</h2>
          <p className={`${BODY} text-gray-600 dark:text-gray-300 max-w-4xl`}>{tr(about.text)}</p>
        </div>
      </section>

      {/* 8. Gallery Section */}
      <section id="gallery" className={`${WRAP} scroll-mt-24`}>
        <div className="text-center mb-8 sm:mb-10">
          <span className={`${EYEBROW} text-emerald-600 dark:text-emerald-400`}>{tr(gallery.eyebrow)}</span>
          <h2 className={`${H2} mt-1`}>{tr(gallery.title)}</h2>
        </div>
        {/* 2 cols phone, 3 cols tablet/laptop, 4 cols large desktop. Fixed ratio keeps every tile the same size */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {galleryImages.map((img, idx) => (
            <div key={idx} className="overflow-hidden rounded-xl sm:rounded-2xl group shadow-md bg-gray-1000 aspect-[4/3]">
              <img
                src={img}
                alt={`Gallery photo ${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover object-center group-hover:scale-505 transition-transform duration-600"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 9. Contact Section */}
      <section id="contact" className={`${WRAP} scroll-mt-24`}>
        <div className="max-w-2xl lg:max-w-3xl mx-auto bg-white dark:bg-gray-800 p-5 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
          <div className="text-center mb-6 sm:mb-8">
            <span className={`${EYEBROW} text-emerald-600 dark:text-emerald-400`}>Reach Out</span>
            <h2 className={`${H2} mt-1`}>Contact Us</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base mt-1">Have questions or want to make a special request? Send us a message.</p>
          </div>
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={100}
                  value={contactForm.name}
                  onChange={handleContactChange('name')}
                  placeholder="John Doe"
                  className={INPUT}
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={150}
                  value={contactForm.email}
                  onChange={handleContactChange('email')}
                  placeholder="name@example.com"
                  className={INPUT}
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">Message</label>
              <textarea
                id="contact-message"
                rows="5"
                required
                maxLength={2000}
                value={contactForm.message}
                onChange={handleContactChange('message')}
                placeholder="Type your message here..."
                className={`${INPUT} resize-y`}
              ></textarea>
            </div>
            <button
              type="submit"
              disabled={isSending}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl font-bold transition shadow-lg shadow-emerald-600/20 text-sm sm:text-base cursor-pointer"
            >
              {isSending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>

    </div>
    </>
  );
};

export default Home;
