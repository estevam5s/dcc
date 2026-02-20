'use client';

import { useEffect, useState } from 'react';
import { dockerAPI, Image } from '../api';
import { Trash2, Download, RefreshCw, Image as ImageIcon } from 'lucide-react';

export default function ImagesPage() {
  const [images, setImages] = useState<Image[]>([]);
  const [loading, setLoading] = useState(true);
  const [pullModal, setPullModal] = useState(false);
  const [pullImage, setPullImage] = useState('');
  const [pulling, setPulling] = useState(false);

  useEffect(() => {
    loadImages();
  }, []);

  const loadImages = async () => {
    try {
      const data = await dockerAPI.getImages();
      setImages(data.images);
    } catch (err) {
      console.error('Failed to load images:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePullImage = async () => {
    if (!pullImage.trim()) return;
    setPulling(true);
    try {
      const [name, tag = 'latest'] = pullImage.split(':');
      await dockerAPI.pullImage(name, tag);
      await loadImages();
      setPullModal(false);
      setPullImage('');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to pull image');
    } finally {
      setPulling(false);
    }
  };

  const handleRemoveImage = async (imageId: string) => {
    if (!confirm('Are you sure you want to remove this image?')) return;
    try {
      await dockerAPI.removeImage(imageId);
      await loadImages();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to remove image');
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-docker-blue"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Images</h1>
          <p className="text-gray-400">Manage your Docker images</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPullModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-docker-blue text-white rounded-lg hover:bg-docker-blue/80"
          >
            <Download className="w-4 h-4" />
            Pull Image
          </button>
          <button
            onClick={loadImages}
            className="flex items-center gap-2 px-4 py-2 bg-docker-card border border-docker-border rounded-lg text-white hover:bg-docker-border"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {images.length === 0 ? (
        <div className="bg-docker-card border border-docker-border rounded-xl p-12 text-center">
          <ImageIcon className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No images found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {images.map((image) => (
            <div
              key={image.id}
              className="bg-docker-card border border-docker-border rounded-xl p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {image.tags.length > 0 ? (
                      image.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-docker-blue/20 text-docker-blue rounded text-sm"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded text-sm">
                        untagged
                      </span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-2">ID: {image.id}</p>
                  <div className="flex gap-4 text-sm text-gray-500">
                    <span>Size: {formatBytes(image.size)}</span>
                    <span>Created: {new Date(image.created).toLocaleDateString()}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveImage(image.id_full)}
                  className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pullModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-docker-card border border-docker-border rounded-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Pull Image</h2>
            <input
              type="text"
              placeholder="image:tag (e.g., nginx:latest)"
              value={pullImage}
              onChange={(e) => setPullImage(e.target.value)}
              className="w-full px-4 py-2 bg-docker-darker border border-docker-border rounded-lg text-white mb-4"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setPullModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handlePullImage}
                disabled={pulling || !pullImage.trim()}
                className="px-4 py-2 bg-docker-blue text-white rounded-lg hover:bg-docker-blue/80 disabled:opacity-50"
              >
                {pulling ? 'Pulling...' : 'Pull'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
