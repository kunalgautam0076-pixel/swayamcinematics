import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Menu, X, Sun, Moon, Lock, LayoutDashboard, UserRound, LogOut } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import BrandLogo from '../common/BrandLogo';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/services', label: 'Services' },
  { to: '/client-portal', label: 'Client Portal' },
  { to: '/journal', label: 'Journal' },
  { to: '/reels', label: 'Reels' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, isAdmin, logout } = useAuth();

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false);
      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll('a[href], button:not([disabled])')
        ).filter((element) => !element.hasAttribute('aria-hidden'));
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) setDrawerOpen(false);
    };
    const previousStyles = {
      overflow: document.body.style.overflow,
      paddingRight: document.body.style.paddingRight,
    };
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('mobile-drawer-open');
    requestAnimationFrame(() => {
      drawerRef.current?.querySelector('button[aria-label="Close menu"]')?.focus();
    });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.body.style.overflow = previousStyles.overflow;
      document.body.style.paddingRight = previousStyles.paddingRight;
      document.body.classList.remove('mobile-drawer-open');
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      menuButtonRef.current?.focus();
    };
  }, [drawerOpen]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      setDrawerOpen(false);
    }
  };

  return (
    <header className={`sticky top-0 z-50 min-h-[64px] backdrop-blur-md border-b transition-all duration-300 ${
      scrolled
        ? 'h-[68px] sm:h-[68px] bg-canvas-light/95 dark:bg-canvas-dark/95 border-border-light dark:border-border-dark shadow-[0_8px_30px_rgba(0,0,0,.06)]'
        : 'h-20 bg-canvas-light/80 dark:bg-canvas-dark/80 border-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 focus:outline-none">
          <BrandLogo className="h-11 sm:h-12 w-auto rounded-xs" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.18em] transition-colors ${
                  isActive
                    ? 'text-gold-600 dark:text-gold-400 font-semibold'
                    : 'text-muted-light dark:text-muted-dark hover:text-ink-light dark:hover:text-ink-dark'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-gold-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAdmin ? (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs uppercase tracking-widest px-3 py-2 border border-gold-500 text-gold-600 dark:text-gold-400 rounded-xs"
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Admin
            </Link>
          ) : (
            <Link
              to="/login"
              aria-label="Account login"
              className="hidden sm:inline-flex w-11 h-11 items-center justify-center rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark"
            >
              <Lock className="w-4 h-4" />
            </Link>
          )}

          <Link
            to="/book"
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-6 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-[0.18em] font-semibold hover:opacity-90 transition-opacity rounded-xs"
          >
            Book a Session
          </Link>

          <button
            ref={menuButtonRef}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-navigation"
            className="lg:hidden w-11 h-11 flex items-center justify-center"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Drawer */}
      {createPortal(
        <AnimatePresence>
          {drawerOpen && (
            <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-[1px] lg:hidden"
            />
            <motion.aside
              ref={drawerRef}
              id="mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mobile-drawer fixed inset-y-0 right-0 z-[70] h-[100dvh] w-[78vw] max-w-[360px] min-w-[280px] overflow-y-auto overscroll-contain bg-[#FAF9F6] dark:bg-[#0F0F0F] px-6 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col border-l border-[#E5E1D8] dark:border-[#2B2B2B] shadow-[-24px_0_64px_rgba(0,0,0,.28)] lg:hidden"
            >
              <div className="flex-1">
                <div className="h-16 mb-3 flex items-center justify-between border-b border-[#E5E1D8] dark:border-[#2B2B2B]">
                  <BrandLogo className="h-9 max-w-[180px]" />
                  <button
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="w-11 h-11 flex items-center justify-center rounded-full border border-[#E5E1D8] dark:border-[#2B2B2B] bg-[#FFFFFF] dark:bg-[#171717]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="flex flex-col">
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `min-h-[52px] px-1 flex items-center text-[14px] sm:text-[15px] uppercase tracking-[0.16em] border-b border-[#E5E1D8] dark:border-[#2B2B2B] ${
                          isActive
                            ? 'text-gold-600 dark:text-gold-400 font-semibold'
                            : 'text-[#4A463F] dark:text-[#CFCBBF]'
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  ))}
                  {isAdmin && (
                    <NavLink
                      to="/admin"
                      onClick={() => setDrawerOpen(false)}
                      className="min-h-[44px] flex items-center text-sm uppercase tracking-[0.18em] text-gold-500"
                    >
                      Admin Dashboard
                    </NavLink>
                  )}
                </nav>
              </div>
              <div className="mt-auto space-y-2">
                {user ? (
                  <>
                    <Link
                      to={isAdmin ? '/admin' : '/client-portal'}
                      onClick={() => setDrawerOpen(false)}
                      className="min-h-[48px] w-full flex items-center justify-center gap-2 border border-border-light dark:border-border-dark text-xs uppercase tracking-[0.18em]"
                    >
                      {isAdmin ? <LayoutDashboard className="w-4 h-4" /> : <UserRound className="w-4 h-4" />}
                      {isAdmin ? 'Admin Dashboard' : 'My Portal'}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="min-h-[48px] w-full flex items-center justify-center gap-2 text-xs uppercase tracking-[0.18em] text-red-500"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="min-h-[48px] w-full flex items-center justify-center gap-2 border border-border-light dark:border-border-dark text-xs uppercase tracking-[0.18em]"
                  >
                    <Lock className="w-4 h-4" /> Sign In
                  </Link>
                )}
                <Link
                  to="/book"
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-[52px] w-full flex shrink-0 items-center justify-center bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-[0.18em] font-semibold"
                >
                  Book a Session
                </Link>
              </div>
            </motion.aside>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </header>
  );
}