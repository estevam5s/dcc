'use client';

import { useEffect, useState } from 'react';
import { dockerAPI, Network } from '../api';
import { Trash2, Plus, RefreshCw, Network as NetworkIcon } from 'lucide-react';

export default function NetworksPage() {
  const [networks, setNetworks] = useState<Network[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [newNetwork, setNewNetwork] = useState({ name: '', driver: 'bridge' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadNetworks();
  }, []);

  const loadNetworks = async () => {
    try {
      const data = await dockerAPI.getNetworks();
      setNetworks(data.networks);
    } catch (err) {
      console.error('Failed to load networks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNetwork = async () => {
    if (!newNetwork.name.trim()) return;
    setCreating(true);
    try {
      await dockerAPI.createNetwork(newNetwork.name, newNetwork.driver);
      await loadNetworks();
      setCreateModal(false);
      setNewNetwork({ name: '', driver: 'bridge' });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create network');
    } finally {
      setCreating(false);
    }
  };

  const handleRemoveNetwork = async (id: string) => {
    if (!confirm('Are you sure you want to remove this network?')) return;
    try {
      await dockerAPI.removeNetwork(id);
      await loadNetworks();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to remove network');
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
          <h1 className="text-3xl font-bold text-white mb-2">Networks</h1>
          <p className="text-gray-400">Manage your Docker networks</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-docker-blue text-white rounded-lg hover:bg-docker-blue/80"
          >
            <Plus className="w-4 h-4" />
            Create Network
          </button>
          <button
            onClick={loadNetworks}
            className="flex items-center gap-2 px-4 py-2 bg-docker-card border border-docker-border rounded-lg text-white hover:bg-docker-border"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {networks.length === 0 ? (
        <div className="bg-docker-card border border-docker-border rounded-xl p-12 text-center">
          <NetworkIcon className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No networks found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {networks.map((network) => (
            <div
              key={network.id}
              className="bg-docker-card border border-docker-border rounded-xl p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">{network.name}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-2">
                    <span>Driver: {network.driver}</span>
                    <span>Scope: {network.scope}</span>
                  </div>
                  {network.subnet && (
                    <p className="text-gray-500 text-sm">Subnet: {network.subnet}</p>
                  )}
                  {network.gateway && (
                    <p className="text-gray-500 text-sm">Gateway: {network.gateway}</p>
                  )}
                  {network.containers.length > 0 && (
                    <div className="mt-2">
                      <span className="text-gray-500 text-sm">Connected containers: </span>
                      <span className="text-white text-sm">{network.containers.length}</span>
                    </div>
                  )}
                </div>
                {network.name !== 'bridge' && network.name !== 'host' && network.name !== 'none' && (
                  <button
                    onClick={() => handleRemoveNetwork(network.id_full)}
                    className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {createModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-docker-card border border-docker-border rounded-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Create Network</h2>
            <input
              type="text"
              placeholder="network name"
              value={newNetwork.name}
              onChange={(e) => setNewNetwork({ ...newNetwork, name: e.target.value })}
              className="w-full px-4 py-2 bg-docker-darker border border-docker-border rounded-lg text-white mb-4"
            />
            <select
              value={newNetwork.driver}
              onChange={(e) => setNewNetwork({ ...newNetwork, driver: e.target.value })}
              className="w-full px-4 py-2 bg-docker-darker border border-docker-border rounded-lg text-white mb-4"
            >
              <option value="bridge">bridge</option>
              <option value="host">host</option>
              <option value="overlay">overlay</option>
              <option value="macvlan">macvlan</option>
            </select>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setCreateModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNetwork}
                disabled={creating || !newNetwork.name.trim()}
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
