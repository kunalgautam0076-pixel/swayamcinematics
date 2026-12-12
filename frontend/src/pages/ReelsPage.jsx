import { useEffect, useState } from 'react';
import { Instagram, Play } from 'lucide-react';
import api from '../api/axios';

const INSTAGRAM_URL =
  'https://www.instagram.com/swayam_cinematic?cnvx=YW9sZzF0MGR5cmRw';

export default function ReelsPage() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/reels')
      .then(({ data }) => setReels(data.reels || []))
      .catch(() => setReels([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 mb-2">
          Motion Stories
        </p>
        <h1 className="text-4xl sm:text-6xl mb-4">Cinematic Reels</h1>
        <p className="text-muted-light dark:text-muted-dark">
          Wedding moments, portraits and cinematic highlights from Swayam Cinematic.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="aspect-[9/16] bg-subtle-light dark:bg-subtle-dark animate-pulse rounded-xs" />
          ))}
        </div>
      ) : reels.length ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {reels.map((reel) => (
            <div key={reel._id} className="group relative aspect-[9/16] overflow-hidden rounded-xs bg-black">
              <video
                src={reel.videoUrl}
                poster={reel.thumbnailUrl}
                muted
                loop
                playsInline
                preload="metadata"
                controls
                className="w-full h-full object-cover"
                aria-label={reel.title}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <Play className="pointer-events-none absolute left-1/2 top-1/2 w-10 h-10 -translate-x-1/2 -translate-y-1/2 text-white/90 drop-shadow-lg" />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border border-border-light dark:border-border-dark rounded-xs">
          <p className="text-muted-light dark:text-muted-dark">New cinematic reels are coming soon.</p>
        </div>
      )}

      <div className="text-center mt-10">
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          className="premium-button inline-flex min-h-[48px] px-8 items-center gap-2 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-[0.18em] font-semibold"
        >
          <Instagram className="w-4 h-4" /> View More
        </a>
      </div>
    </div>
  );
}
