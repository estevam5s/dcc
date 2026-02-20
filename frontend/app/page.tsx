'use client';

import { useEffect, useState } from 'react';
import { dockerAPI, Stats } from './api';
import { Box, Image, HardDrive, Network, Cpu, MemoryStick, Activity, Server } from 'lucide-react';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadStats = async () => {
    try {
      const data = await dockerAPI.getStats();
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-docker-blue"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500 rounded-lg p-6">
        <h2 className="text-red-500 text-lg font-semibold mb-2">Connection Error</h2>
        <p className="text-gray-300">{error}</p>
        <button 
          onClick={loadStats}
          className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
        >
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Containers',
      value: stats?.containers.total || 0,
      icon: Box,
      color: 'text-docker-blue',
      bgColor: 'bg-docker-blue/10',
    },
    {
      title: 'Running',
      value: stats?.containers.running || 0,
      icon: Server,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Stopped',
      value: stats?.containers.stopped || 0,
      icon: Activity,
      color: 'text-gray-400',
      bgColor: 'bg-gray-500/10',
    },
    {
      title: 'Images',
      value: stats?.images.total || 0,
      icon: Image,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Volumes',
      value: stats?.volumes.total || 0,
      icon: HardDrive,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
    },
    {
      title: 'Networks',
      value: stats?.networks.total || 0,
      icon: Network,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Overview of your Docker environment</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-docker-card border border-docker-border rounded-xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${card.bgColor}`}>
                  <Icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
              <p className="text-gray-400 text-sm">{card.title}</p>
              <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-docker-card border border-docker-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Cpu className="w-5 h-5 text-docker-blue" />
            <h2 className="text-lg font-semibold text-white">CPU Usage</h2>
          </div>
          <div className="flex items-end gap-4">
            <div className="text-4xl font-bold text-white">
              {stats?.resources.cpu_percent || 0}%
            </div>
            <div className="flex-1 bg-docker-border rounded-full h-2">
              <div
                className="bg-docker-blue rounded-full h-2 transition-all"
                style={{ width: `${Math.min(stats?.resources.cpu_percent || 0, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-docker-card border border-docker-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <MemoryStick className="w-5 h-5 text-docker-blue" />
            <h2 className="text-lg font-semibold text-white">Memory Usage</h2>
          </div>
          <div className="flex items-end gap-4">
            <div className="text-4xl font-bold text-white">
              {formatBytes(stats?.resources.memory_usage || 0)}
            </div>
            <div className="text-gray-400 mb-1">
              / {formatBytes(stats?.resources.memory_limit || 0)}
            </div>
          </div>
          <div className="mt-4 bg-docker-border rounded-full h-2">
            <div
              className="bg-docker-blue rounded-full h-2 transition-all"
              style={{ width: `${Math.min(stats?.resources.memory_percent || 0, 100)}%` }}
            ></div>
          </div>
          <p className="text-gray-400 text-sm mt-2">
            {stats?.resources.memory_percent || 0}% used
          </p>
        </div>
      </div>

      <div className="mt-8 bg-docker-card border border-docker-border rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Storage</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-gray-400 text-sm">Images Size</p>
            <p className="text-xl font-semibold text-white">
              {formatBytes(stats?.images.total_size || 0)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
