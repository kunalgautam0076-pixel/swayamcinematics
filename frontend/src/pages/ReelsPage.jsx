import { useEffect, useRef, useState } from 'react';
import { Instagram, Play } from 'lucide-react';
import api from '../api/axios';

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

export default function ReelsPage() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const fullscreenVideoRef = useRef(null);

  useEffect(() => {
    api
      .get('/reels')
      .then(({ data }) => setReels(data.reels || []))
      .catch(() => setReels([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && fullscreenVideoRef.current) {
        fullscreenVideoRef.current.pause();
        fullscreenVideoRef.current.controls = false;
        fullscreenVideoRef.current = null;
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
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
            <button
              type="button"
              key={reel._id}
              onClick={(event) => {
                const video = event.currentTarget.querySelector('video');
                if (!video) return;
                fullscreenVideoRef.current = video;
                video.currentTime = 0;
                video.muted = false;
                video.controls = true;
                video.play().catch(() => {});
                if (video.requestFullscreen) {
                  video.requestFullscreen().catch(() => {});
                }
              }}
              className="group relative aspect-[9/16] overflow-hidden rounded-xs bg-black text-left"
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
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-black/35 px-4 py-3 text-center shadow-lg backdrop-blur-[2px]">
                <span className="block font-serif text-[20px] leading-none tracking-[0.22em] text-white">
                  SWAYAM
                </span>
                <span className="mt-2 flex items-center justify-center gap-2 text-[7px] font-bold tracking-[0.34em] text-gold-400">
                  <span className="h-px w-5 bg-gold-400" />
                  CINEMATIC
                  <span className="h-px w-5 bg-gold-400" />
                </span>
              </div>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/70 bg-black/35 text-white">
                  <Play className="ml-0.5 h-6 w-6 fill-white" />
                </span>
              </div>
            </button>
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
