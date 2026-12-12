import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Star, ChevronLeft, ChevronRight, Instagram, Play, X } from 'lucide-react';
import api from '../api/axios';
import BlurImage from '../components/common/BlurImage';
import Reveal from '../components/common/Reveal';

const HERO_SLIDES = [

  {
    image: '/Portrait.jpeg',
    subtitle: 'Editorial & Luxury Events',
    title: 'Every Frame Crafted Like Cinema.',
  },
  {
    image: '/Wedding.jpeg',
    subtitle: 'Weddings & Cinematography',
    title: 'Timeless Stories, Told in Light.',
  },
  
  {
    image: '/Events.jpeg',
    subtitle: 'Editorial & Luxury Events',
    title: 'Every Frame Crafted Like Cinema.',
  },
];

const CATEGORIES = [
  { name: 'Weddings', img: '/Wedding.jpeg' },
  { name: 'Portraits', img: '/Portrait.jpeg' },
  { name: 'Commercial', img: '/category-commercial.jpg' },
  { name: 'Events', img: '/Events.jpeg' },
];

const INSTAGRAM_URL =
  'https://www.instagram.com/swayam_cinematic?cnvx=YW9sZzF0MGR5cmRw';

const getReelPoster = (reel) => {
  if (reel.thumbnailUrl) return reel.thumbnailUrl;
  if (!reel.videoUrl?.includes('/upload/')) return reel.videoUrl;
  return reel.videoUrl.replace(
    '/upload/',
    '/upload/so_1,w_900,h_1600,c_fill,g_auto,q_auto:good,f_jpg/'
  );
};

export default function HomePage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [tIdx, setTIdx] = useState(0);
  const [reels, setReels] = useState([]);
  const [selectedReel, setSelectedReel] = useState(null);
  const reelsTrackRef = useRef(null);
  const reelModalVideoRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length), 6500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    api.get('/portfolio?featured=true&limit=6').then(({ data }) => setFeatured(data.items || [])).catch(() => {});
    api.get('/content/testimonials').then(({ data }) => setTestimonials(data.testimonials || [])).catch(() => {});
    api.get('/reels').then(({ data }) => setReels(data.reels || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const track = reelsTrackRef.current;
    if (!track || reels.length < 2) return undefined;

    const keepCarouselLooping = () => {
      const cards = Array.from(track.querySelectorAll('[data-reel-card]'));
      if (cards.length < reels.length * 3) return;

      const sequenceWidth =
        cards[reels.length].offsetLeft - cards[0].offsetLeft;
      if (sequenceWidth <= 0) return;

      const viewportWidth = track.clientWidth;
      const leftBoundary = cards[reels.length * 2]?.offsetLeft -
        (viewportWidth - cards[reels.length * 2].offsetWidth) / 2;
      const rightBoundary = cards[reels.length * 5]?.offsetLeft -
        (viewportWidth - cards[reels.length * 5].offsetWidth) / 2;

      if (track.scrollLeft < leftBoundary - sequenceWidth) {
        track.scrollLeft += sequenceWidth;
      } else if (track.scrollLeft > rightBoundary + sequenceWidth) {
        track.scrollLeft -= sequenceWidth;
      }
    };

    const updateCenterReel = () => {
      const cards = Array.from(track.querySelectorAll('[data-reel-card]'));
      if (!cards.length) return;
      const viewportCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
      let closestCard = cards[0];
      let closestDistance = Number.POSITIVE_INFINITY;

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const distance = Math.abs(viewportCenter - cardCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestCard = card;
        }
        const scale = Math.max(0.72, 1 - distance / Math.max(track.clientWidth * 0.75, 1) * 0.28);
        card.style.transform = `scale(${scale})`;
        card.style.opacity = String(Math.max(0.58, scale));
        card.style.zIndex = scale > 0.94 ? '10' : '1';
      });

      cards.forEach((card) => card.classList.remove('reel-card-active'));
      closestCard.classList.add('reel-card-active');
      closestCard.style.transform = 'scale(1.08)';
      closestCard.style.opacity = '1';
      closestCard.style.zIndex = '20';
    };

    const handleScroll = () => {
      keepCarouselLooping();
      updateCenterReel();
    };

    updateCenterReel();
    track.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    requestAnimationFrame(() => {
      const activeIndex = reels.length * 3 + Math.floor(reels.length / 2);
      const cards = track.querySelectorAll('[data-reel-card]');
      const activeCard = cards[activeIndex];
      if (activeCard) {
        track.scrollLeft =
          activeCard.offsetLeft - (track.clientWidth - activeCard.offsetWidth) / 2;
      }
      requestAnimationFrame(updateCenterReel);
    });

    return () => {
      track.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [reels]);

  useEffect(() => {
    if (!selectedReel) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeReel();
    };
    window.addEventListener('keydown', handleKeyDown);
    const video = reelModalVideoRef.current;
    if (video) {
      video.currentTime = 0;
      video.muted = false;
      video.controls = true;
      video.play().catch(() => {});
    }
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedReel]);

  const closeReel = () => {
    if (reelModalVideoRef.current) reelModalVideoRef.current.pause();
    setSelectedReel(null);
  };

  useEffect(() => {
    if (testimonials.length < 2) return undefined;
    const timer = setInterval(
      () => setTIdx((i) => (i + 1) % testimonials.length),
      7000
    );
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const currentSlide = HERO_SLIDES[slideIdx];

  return (
    <div>
      {/* Full-Bleed Hero Slider */}
      <section className="relative h-[88vh] min-h-[580px] max-h-[960px] w-full overflow-hidden bg-black">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentSlide.image}
            src={currentSlide.image}
            alt={currentSlide.title}
            fetchPriority={slideIdx === 0 ? 'high' : 'auto'}
            loading={slideIdx === 0 ? 'eager' : 'lazy'}
            decoding="async"
            initial={{ opacity: 0, scale: 1.1, filter: 'saturate(.75) blur(4px)' }}
            animate={{ opacity: 0.72, scale: 1, filter: 'saturate(.92) blur(0px)' }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
        <div className="hero-vignette absolute inset-0" />

        <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-20 sm:pb-28 text-white">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-gold-400 mb-4">
                {currentSlide.subtitle}
              </p>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-medium max-w-3xl leading-[1.08]">
                {currentSlide.title}
              </h1>
            </motion.div>
          </AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.7 }}
            className="flex flex-wrap gap-4 mt-8"
          >
            <Link
              to="/portfolio"
              className="premium-button min-h-[48px] px-8 bg-white text-black text-xs uppercase tracking-[0.2em] font-semibold flex items-center gap-2 hover:bg-gold-400 transition-colors"
            >
              View Portfolio <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/book"
              className="premium-button min-h-[48px] px-8 border border-white/70 text-white text-xs uppercase tracking-[0.2em] font-semibold flex items-center hover:bg-white/10 transition-colors"
            >
              Book a Session
            </Link>
          </motion.div>
        </div>

        <div className="absolute z-20 right-4 sm:right-8 bottom-8 sm:bottom-12 flex items-center gap-2">
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={`${slide.image}-${index}`}
              type="button"
              onClick={() => setSlideIdx(index)}
              aria-label={`Show slide ${index + 1}`}
              className={`hero-dot h-1.5 rounded-full transition-all duration-500 ${
                slideIdx === index ? 'w-10 bg-gold-400' : 'w-4 bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 mb-2">Specialties</p>
            <h2 className="text-3xl sm:text-5xl">Curated Disciplines</h2>
          </div>
          <Link to="/services" className="text-xs uppercase tracking-[0.2em] inline-flex items-center gap-2 hover:text-gold-500">
            Explore Packages <ArrowRight className="w-4 h-4" />
          </Link>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((cat, index) => (
            <Reveal key={cat.name} delay={index * 0.08} y={38}>
              <Link
                to={`/portfolio?category=${cat.name}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-xs"
              >
                <BlurImage src={cat.img} alt={cat.name} className="group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-6">
                  <div>
                    <h3 className="text-2xl text-white font-serif">{cat.name}</h3>
                    <span className="text-[11px] uppercase tracking-[0.2em] text-gold-400">View Gallery</span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* About Split + Stats */}
      <section className="bg-surface-light dark:bg-surface-dark border-y border-border-light dark:border-border-dark py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <Reveal className="aspect-[4/5] overflow-hidden rounded-xs">
            <BlurImage
              src="/about-studio.jpg"
              alt="Swayam Cinematic Lead Photographer"
            />
          </Reveal>
          <Reveal className="space-y-6" delay={0.12}>
            <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400">The Studio</p>
            <h2 className="text-3xl sm:text-5xl leading-tight">
              Visual Storytelling Rooted in Emotion & Cinema.
            </h2>
            <p className="text-muted-light dark:text-muted-dark leading-relaxed">
              Founded with a devotion to natural light and unobtrusive direction, Swayam Cinematic
              blends editorial still photography with 4K documentary filmmaking. Every wedding,
              portrait, and brand campaign is graded individually for heirloom longevity.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border-light dark:border-border-dark">
              <div>
                <p className="text-3xl sm:text-4xl font-serif text-gold-600 dark:text-gold-400">8+</p>
                <p className="text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark mt-1">Years Active</p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-serif text-gold-600 dark:text-gold-400">340+</p>
                <p className="text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark mt-1">Shoots Done</p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-serif text-gold-600 dark:text-gold-400">14</p>
                <p className="text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark mt-1">Awards</p>
              </div>
            </div>
            <Link to="/about" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] pt-2 hover:text-gold-500">
              Read Our Story <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Cinematic Reels */}
      {reels.length > 0 && (
        <section className="py-16 sm:py-20 border-b border-border-light dark:border-border-dark">
          <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8">
            <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 mb-2">
              Motion Stories
            </p>
            <h2 className="text-3xl sm:text-5xl">Cinematic Reels</h2>
          </Reveal>

          <div className="relative">
            <div
              ref={reelsTrackRef}
              className="reels-track flex gap-3 sm:gap-4 overflow-x-auto px-4 sm:px-6 lg:px-8 pb-2 scroll-smooth snap-x snap-mandatory"
            >
              {[...reels, ...reels, ...reels, ...reels, ...reels, ...reels, ...reels].map((reel, copyIndex) => (
                <button
                  type="button"
                  key={`${reel._id}-${copyIndex}`}
                  data-reel-card
                  onClick={() => setSelectedReel(reel)}
                  className="reel-card group relative aspect-[9/16] w-[min(60vw,260px)] sm:w-[220px] lg:w-[260px] shrink-0 overflow-hidden rounded-xs bg-black snap-center text-left transition-[transform,opacity] duration-300"
                  aria-label={`Play ${reel.title}`}
                >
                  <video
                    src={reel.videoUrl}
                    poster={getReelPoster(reel)}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                    aria-label={reel.title}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
                  <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-black/35 px-4 py-3 text-center shadow-lg backdrop-blur-[2px]">
                    <span className="block font-serif text-[20px] leading-none tracking-[0.22em] text-white">SWAYAM</span>
                    <span className="mt-2 flex items-center justify-center gap-2 text-[7px] font-bold tracking-[0.34em] text-gold-400">
                      <span className="h-px w-5 bg-gold-400" />
                      CINEMATIC
                      <span className="h-px w-5 bg-gold-400" />
                    </span>
                  </div>
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/70 bg-black/35 text-white">
                      <Play className="ml-0.5 h-6 w-6 fill-white" />
                    </span>
                  </span>
                </button>
              ))}
            </div>

          </div>

          <div className="mt-8 text-center">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="premium-button inline-flex min-h-[48px] px-8 items-center gap-2 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-[0.18em] font-semibold"
            >
              <Instagram className="w-4 h-4" /> View More
            </a>
          </div>
        </section>
      )}

      {selectedReel && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={selectedReel.title}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeReel();
          }}
        >
          <button
            type="button"
            onClick={closeReel}
            aria-label="Close reel"
            className="absolute right-3 top-3 z-[101] sm:right-6 sm:top-6 w-12 h-12 rounded-full border border-white/30 bg-black/50 text-white flex items-center justify-center backdrop-blur-md"
          >
            <X className="w-6 h-6" />
          </button>
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            className="relative w-[min(92vw,430px)] h-[min(88dvh,764px)] overflow-hidden rounded-sm bg-black shadow-2xl"
          >
            <video
              ref={reelModalVideoRef}
              src={selectedReel.videoUrl}
              poster={getReelPoster(selectedReel)}
              muted={false}
              loop
              playsInline
              controls
              autoPlay
              className="w-full h-full object-contain bg-black"
              aria-label={selectedReel.title}
              onEnded={closeReel}
            />
          </motion.div>
        </div>
      )}

      {/* Featured Masonry Preview */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <Reveal className="text-center max-w-xl mx-auto mb-12">
            <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 mb-2">Selected Works</p>
            <h2 className="text-3xl sm:text-5xl">Featured Archive</h2>
          </Reveal>
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {featured.map((item, index) => (
              <Reveal key={item._id} delay={(index % 3) * 0.08} className="break-inside-avoid">
                <Link to="/portfolio" className="block group overflow-hidden">
                  <div className="aspect-[4/5] w-full overflow-hidden">
                    <BlurImage src={item.thumbnailUrl || item.imageUrl} alt={item.title} className="group-hover:scale-105" />
                  </div>
                  <div className="pt-3 flex justify-between items-center text-xs">
                    <span className="font-medium">{item.title}</span>
                    <span className="text-muted-light dark:text-muted-dark uppercase tracking-widest">{item.category}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Client Testimonials Carousel */}
      {testimonials.length > 0 && (
        <section className="bg-subtle-light dark:bg-subtle-dark py-20">
          <Reveal className="max-w-3xl mx-auto px-4 text-center">
            <div className="flex justify-center gap-1 mb-6">
              {Array.from({ length: testimonials[tIdx]?.rating || 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-gold-500 text-gold-500" />
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={testimonials[tIdx]?.quote}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45 }}
                className="text-2xl sm:text-3xl font-serif italic leading-relaxed mb-6"
              >
                “{testimonials[tIdx]?.quote}”
              </motion.blockquote>
            </AnimatePresence>
            <p className="text-xs uppercase tracking-[0.2em] font-semibold">{testimonials[tIdx]?.clientName}</p>
            <p className="text-xs text-muted-light dark:text-muted-dark mt-1">{testimonials[tIdx]?.eventType}</p>
            {testimonials.length > 1 && (
              <div className="flex justify-center gap-4 mt-8">
                <button
                  onClick={() => setTIdx((i) => (i - 1 + testimonials.length) % testimonials.length)}
                  aria-label="Previous testimonial"
                  className="w-11 h-11 rounded-full border border-border-light dark:border-border-dark flex items-center justify-center hover:border-gold-500"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setTIdx((i) => (i + 1) % testimonials.length)}
                  aria-label="Next testimonial"
                  className="w-11 h-11 rounded-full border border-border-light dark:border-border-dark flex items-center justify-center hover:border-gold-500"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </Reveal>
        </section>
      )}

    </div>
  );
}