import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Image as ImageIcon,
  FolderLock,
  Calendar,
  FileText,
  Clapperboard,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/common/BrandLogo';
import OverviewStats from '../components/admin/OverviewStats';
import PortfolioManager from '../components/admin/PortfolioManager';
import GalleryManager from '../components/admin/GalleryManager';
import BookingManager from '../components/admin/BookingManager';
import ContentManager from '../components/admin/ContentManager';
import ReelManager from '../components/admin/ReelManager';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'portfolio', label: 'Portfolio', icon: ImageIcon },
  { id: 'galleries', label: 'Client Galleries', icon: FolderLock },
  { id: 'bookings', label: 'Bookings', icon: Calendar },
  { id: 'content', label: 'Content & Inquiries', icon: FileText },
  { id: 'reels', label: 'Reels', icon: Clapperboard },
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileNavOpen(false);
    };
    const previousStyles = {
      overflow: document.body.style.overflow,
      paddingRight: document.body.style.paddingRight,
    };
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('mobile-drawer-open');
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.body.style.overflow = previousStyles.overflow;
      document.body.style.paddingRight = previousStyles.paddingRight;
      document.body.classList.remove('mobile-drawer-open');
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileNavOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen lg:flex bg-canvas-light dark:bg-canvas-dark">
      {/* Mobile Admin Header */}
      <header className="lg:hidden sticky top-0 z-40 h-16 px-4 bg-canvas-light/95 dark:bg-canvas-dark/95 backdrop-blur-md border-b border-border-light dark:border-border-dark flex items-center justify-between">
        <BrandLogo className="h-9 w-auto rounded-xs" />
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open admin navigation"
          aria-expanded={mobileNavOpen}
          aria-controls="admin-mobile-navigation"
          className="w-11 h-11 flex items-center justify-center rounded-full border border-border-light dark:border-border-dark"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark p-5 flex-col justify-between">
        <div>
          <div className="mb-8">
            <BrandLogo className="h-10 rounded-xs" />
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark hover:text-gold-500"
            >
              View Site <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <nav className="flex flex-col gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => selectTab(tab.id)}
                  className={`min-h-[48px] w-full px-3.5 rounded-xs text-xs uppercase tracking-widest flex items-center gap-3 whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark font-semibold'
                      : 'text-muted-light dark:text-muted-dark hover:bg-subtle-light dark:hover:bg-subtle-dark'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex min-h-[44px] w-full px-3.5 items-center gap-3 text-xs uppercase tracking-widest text-red-500 hover:bg-red-500/10 rounded-xs"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </aside>

      {/* Mobile Admin Drawer */}
      {createPortal(
        <AnimatePresence>
          {mobileNavOpen && (
            <>
            <motion.button
              type="button"
              aria-label="Close admin navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden fixed inset-0 z-[60] bg-black/70 backdrop-blur-[2px]"
            />
            <motion.aside
              id="admin-mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Admin navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden fixed inset-y-0 left-0 z-[70] h-[100dvh] w-[88vw] max-w-[340px] overflow-y-auto overscroll-contain bg-[#FAF9F6] dark:bg-[#0F0F0F] border-r border-[#E5E1D8] dark:border-[#2B2B2B] p-5 flex flex-col justify-between shadow-[18px_0_48px_rgba(0,0,0,.22)]"
            >
              <div>
                <div className="h-11 mb-8 flex items-center justify-between">
                  <BrandLogo className="h-9 w-auto rounded-xs" />
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    aria-label="Close admin navigation"
                    className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="flex flex-col gap-1">
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => selectTab(tab.id)}
                        className={`min-h-[48px] w-full px-3.5 rounded-xs text-xs uppercase tracking-widest flex items-center gap-3 text-left transition-colors ${
                          activeTab === tab.id
                            ? 'bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark font-semibold'
                            : 'text-muted-light dark:text-muted-dark hover:bg-subtle-light dark:hover:bg-subtle-dark'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>
              </div>
              <div className="space-y-2">
                <Link
                  to="/"
                  onClick={() => setMobileNavOpen(false)}
                  className="min-h-[44px] px-3.5 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark"
                >
                  <ExternalLink className="w-4 h-4" /> View Site
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-[44px] w-full px-3.5 flex items-center gap-3 text-xs uppercase tracking-widest text-red-500 hover:bg-red-500/10 rounded-xs"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </motion.aside>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto lg:overflow-x-hidden">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400">
            Swayam Cinematic Admin
          </p>
          <h1 className="text-3xl sm:text-4xl font-serif capitalize mt-1">
            {TABS.find((t) => t.id === activeTab)?.label}
          </h1>
        </div>

        {activeTab === 'overview' && <OverviewStats />}
        {activeTab === 'portfolio' && <PortfolioManager />}
        {activeTab === 'galleries' && <GalleryManager />}
        {activeTab === 'bookings' && <BookingManager />}
        {activeTab === 'content' && <ContentManager />}
        {activeTab === 'reels' && <ReelManager />}
      </main>
    </div>
  );
}