'use client';

import { useEffect, useState } from 'react';
import { dockerAPI, Volume } from '../api';
import { Trash2, Plus, RefreshCw, HardDrive } from 'lucide-react';

export default function VolumesPage() {
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [newVolume, setNewVolume] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadVolumes();
  }, []);

  const loadVolumes = async () => {
    try {
      const data = await dockerAPI.getVolumes();
      setVolumes(data.volumes);
    } catch (err) {
      console.error('Failed to load volumes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVolume = async () => {
    if (!newVolume.trim()) return;
    setCreating(true);
    try {
      await dockerAPI.createVolume(newVolume);
      await loadVolumes();
      setCreateModal(false);
      setNewVolume('');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create volume');
    } finally {
      setCreating(false);
    }
  };

  const handleRemoveVolume = async (name: string) => {
    if (!confirm('Are you sure you want to remove this volume?')) return;
    try {
      await dockerAPI.removeVolume(name);
      await loadVolumes();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to remove volume');
    }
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
          <h1 className="text-3xl font-bold text-white mb-2">Volumes</h1>
          <p className="text-gray-400">Manage your Docker volumes</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-docker-blue text-white rounded-lg hover:bg-docker-blue/80"
          >
            <Plus className="w-4 h-4" />
            Create Volume
          </button>
          <button
            onClick={loadVolumes}
            className="flex items-center gap-2 px-4 py-2 bg-docker-card border border-docker-border rounded-lg text-white hover:bg-docker-border"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {volumes.length === 0 ? (
        <div className="bg-docker-card border border-docker-border rounded-xl p-12 text-center">
          <HardDrive className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No volumes found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {volumes.map((volume) => (
            <div
              key={volume.name}
              className="bg-docker-card border border-docker-border rounded-xl p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">{volume.name}</h3>
                  <div className="flex gap-4 text-sm text-gray-500">
                    <span>Driver: {volume.driver}</span>
                    <span>Scope: {volume.scope}</span>
                  </div>
                  <p className="text-gray-500 text-sm mt-2">Mountpoint: {volume.mountpoint}</p>
                </div>
                <button
                  onClick={() => handleRemoveVolume(volume.name)}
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

      {createModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-docker-card border border-docker-border rounded-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Create Volume</h2>
            <input
              type="text"
              placeholder="volume name"
              value={newVolume}
              onChange={(e) => setNewVolume(e.target.value)}
              className="w-full px-4 py-2 bg-docker-darker border border-docker-border rounded-lg text-white mb-4"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setCreateModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateVolume}
                disabled={creating || !newVolume.trim()}
                className="px-4 py-2 bg-docker-blue text-white rounded-lg hover:bg-docker-blue/80 disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
