import { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

export default function ReelManager() {
  const [reels, setReels] = useState([]);
  const [files, setFiles] = useState([]);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadReels = async () => {
    const { data } = await api.get('/reels');
    setReels(data.reels || []);
  };

  useEffect(() => {
    loadReels();
  }, []);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!files.length) return toast.error('Select at least one reel.');

    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('videos', file));
    formData.append('title', title || 'Swayam Cinematic Reel');
    setUploading(true);
    try {
      await api.post('/reels', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Reels uploaded.');
      setFiles([]);
      setTitle('');
      loadReels();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Reel upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this reel permanently?')) return;
    await api.delete(`/reels/${id}`);
    setReels((prev) => prev.filter((reel) => reel._id !== id));
    toast.success('Reel deleted.');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleUpload} className="p-6 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs space-y-4">
        <h3 className="text-xl font-serif">Upload Cinematic Reels</h3>
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Reel title"
          className="w-full min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
        />
        <label className="block border-2 border-dashed border-border-light dark:border-border-dark p-6 text-center cursor-pointer hover:border-gold-500 rounded-xs">
          <Upload className="w-6 h-6 mx-auto text-gold-500 mb-2" />
          <p className="text-sm">{files.length ? `${files.length} reel(s) selected` : 'Upload MP4, MOV or WebM reels (max 100MB each)'}</p>
          <input
            type="file"
            multiple
            accept="video/mp4,video/quicktime,video/webm"
            onChange={(event) => setFiles(event.target.files)}
            className="hidden"
          />
        </label>
        <button
          type="submit"
          disabled={uploading}
          className="min-h-[44px] px-6 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold rounded-xs"
        >
          {uploading ? 'Uploading...' : 'Upload Reels'}
        </button>
      </form>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {reels.map((reel) => (
          <div key={reel._id} className="overflow-hidden rounded-xs border border-border-light dark:border-border-dark">
            <video src={reel.videoUrl} poster={reel.thumbnailUrl} controls muted preload="metadata" className="w-full aspect-[9/16] object-cover bg-black" />
            <div className="p-3 flex items-center justify-between gap-2">
              <p className="text-xs truncate">{reel.title}</p>
              <button onClick={() => handleDelete(reel._id)} aria-label={`Delete ${reel.title}`} className="p-1.5 text-red-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
