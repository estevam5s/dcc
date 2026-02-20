'use client';

import { useEffect, useState } from 'react';
import { dockerAPI, Container, ContainerStats } from '../api';
import { 
  Play, 
  Square, 
  RotateCcw, 
  Trash2, 
  FileText, 
  Terminal, 
  RefreshCw,
  Box
} from 'lucide-react';

export default function ContainersPage() {
  const [containers, setContainers] = useState<Container[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContainer, setSelectedContainer] = useState<Container | null>(null);
  const [logs, setLogs] = useState<string>('');
  const [showLogs, setShowLogs] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [stats, setStats] = useState<Record<string, ContainerStats>>({});

  useEffect(() => {
    loadContainers();
    const interval = setInterval(loadContainers, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadContainers = async () => {
    try {
      const data = await dockerAPI.getContainers();
      setContainers(data.containers);
      
      const statsPromises = data.containers
        .filter(c => c.state === 'running')
        .map(async (c) => {
          try {
            const s = await dockerAPI.getContainerStats(c.id_full);
            return { id: c.id_full, stats: s };
          } catch {
            return null;
          }
        });
      
      const statsResults = await Promise.all(statsPromises);
      const newStats: Record<string, ContainerStats> = {};
      statsResults.forEach((r) => {
        if (r) newStats[r.id] = r.stats;
      });
      setStats(prev => ({ ...prev, ...newStats }));
    } catch (err) {
      console.error('Failed to load containers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action: string, containerId: string) => {
    setActionLoading(containerId);
    try {
      switch (action) {
        case 'start':
          await dockerAPI.startContainer(containerId);
          break;
        case 'stop':
          await dockerAPI.stopContainer(containerId);
          break;
        case 'restart':
          await dockerAPI.restartContainer(containerId);
          break;
        case 'remove':
          if (confirm('Are you sure you want to remove this container?')) {
            await dockerAPI.removeContainer(containerId);
          }
          break;
      }
      await loadContainers();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const viewLogs = async (container: Container) => {
    setSelectedContainer(container);
    setShowLogs(true);
    try {
      const data = await dockerAPI.getContainerLogs(container.id_full);
      setLogs(data.logs);
    } catch (err) {
      setLogs('Failed to load logs');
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
          <h1 className="text-3xl font-bold text-white mb-2">Containers</h1>
          <p className="text-gray-400">Manage your Docker containers</p>
        </div>
        <button
          onClick={loadContainers}
          className="flex items-center gap-2 px-4 py-2 bg-docker-card border border-docker-border rounded-lg text-white hover:bg-docker-border"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {containers.length === 0 ? (
        <div className="bg-docker-card border border-docker-border rounded-xl p-12 text-center">
          <Box className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No containers found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {containers.map((container) => (
            <div
              key={container.id}
              className="bg-docker-card border border-docker-border rounded-xl p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-white">{container.name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      container.state === 'running'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {container.status}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-2">{container.image}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <span>ID: {container.id}</span>
                    <span>Created: {container.created}</span>
                    {container.ports.length > 0 && (
                      <span>Ports: {container.ports.join(', ')}</span>
                    )}
                  </div>
                  {container.state === 'running' && stats[container.id_full] && (
                    <div className="mt-4 flex gap-6 text-sm">
                      <div>
                        <span className="text-gray-500">CPU: </span>
                        <span className="text-white">{stats[container.id_full].cpu_percent}%</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Memory: </span>
                        <span className="text-white">
                          {formatBytes(stats[container.id_full].memory_usage)} / {formatBytes(stats[container.id_full].memory_limit)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  {container.state === 'running' ? (
                    <>
                      <button
                        onClick={() => handleAction('stop', container.id_full)}
                        disabled={actionLoading === container.id_full}
                        className="p-2 rounded-lg bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                        title="Stop"
                      >
                        <Square className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleAction('restart', container.id_full)}
                        disabled={actionLoading === container.id_full}
                        className="p-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                        title="Restart"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleAction('start', container.id_full)}
                      disabled={actionLoading === container.id_full}
                      className="p-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30"
                      title="Start"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => viewLogs(container)}
                    className="p-2 rounded-lg bg-gray-500/20 text-gray-400 hover:bg-gray-500/30"
                    title="View Logs"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleAction('remove', container.id_full)}
                    disabled={actionLoading === container.id_full}
                    className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showLogs && selectedContainer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-docker-card border border-docker-border rounded-xl w-full max-w-4xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-docker-border">
              <h2 className="text-lg font-semibold text-white">
                Logs: {selectedContainer.name}
              </h2>
              <button
                onClick={() => setShowLogs(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <pre className="text-sm text-gray-300 font-mono whitespace-pre-wrap">
                {logs || 'No logs available'}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
