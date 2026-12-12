import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Youtube, Phone, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import BrandLogo from '../common/BrandLogo';

export default function Footer() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success('Subscribed to Swayam Cinematic Journal.');
    setEmail('');
  };

  return (
    <footer className="bg-surface-light dark:bg-surface-dark border-t border-border-light dark:border-border-dark pb-20 sm:pb-12 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        <div className="space-y-4">
          <BrandLogo className="h-12 rounded-xs" />
          <p className="text-sm text-muted-light dark:text-muted-dark leading-relaxed">
            Luxury wedding photography, editorial portraiture, and 4K cinematography crafted with
            timeless restraint.
          </p>
          <div className="flex items-center gap-4 pt-2">
            <a href="https://www.instagram.com/swayam_cinematic?cnvx=YW9sZzF0MGR5cmRw" target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-gold-500 transition-colors">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" className="hover:text-gold-500 transition-colors">
              <Youtube className="w-5 h-5" />
            </a>
            <a href="tel:8055378220" aria-label="Call Studio" className="hover:text-gold-500 transition-colors">
              <Phone className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-sans text-xs uppercase tracking-[0.2em] font-semibold mb-4">Explore</h4>
          <ul className="space-y-2.5 text-sm text-muted-light dark:text-muted-dark">
            <li><Link to="/portfolio" className="hover:text-gold-500">Portfolio</Link></li>
            <li><Link to="/services" className="hover:text-gold-500">Services & Pricing</Link></li>
            <li><Link to="/client-portal" className="hover:text-gold-500">Client Proofing Portal</Link></li>
            <li><Link to="/journal" className="hover:text-gold-500">Editorial Journal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-xs uppercase tracking-[0.2em] font-semibold mb-4">Studio Info</h4>
          <ul className="space-y-2.5 text-sm text-muted-light dark:text-muted-dark">
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-gold-500" /> +91 80553 78220</li>
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-gold-500" /> hello@swayamcinematic.com</li>
            <li>Tue – Sun: 10:00 AM – 7:00 PM</li>
            <li>Available Worldwide for Destination Shoots</li>
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-xs uppercase tracking-[0.2em] font-semibold mb-4">The Journal</h4>
          <p className="text-sm text-muted-light dark:text-muted-dark mb-4">
            Seasonal availability alerts, wedding planning guides, and new film releases.
          </p>
          <form onSubmit={handleSubscribe} className="flex border-b border-border-light dark:border-border-dark pb-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              required
              className="w-full bg-transparent text-sm focus:outline-none"
            />
            <button type="submit" aria-label="Subscribe" className="text-gold-500 pl-2">
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 pt-6 border-t border-border-light dark:border-border-dark flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted-light dark:text-muted-dark">
        <p>© {new Date().getFullYear()} Swayam Cinematic Videography. All rights reserved.</p>
        <div className="flex gap-6">
          <Link to="/contact" className="hover:text-gold-500">Privacy</Link>
          <Link to="/login" className="hover:text-gold-500">Studio Login</Link>
        </div>
      </div>
    </footer>
  );
}