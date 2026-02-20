const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface Container {
  id: string;
  id_full: string;
  name: string;
  image: string;
  status: string;
  state: string;
  ports: string[];
  created: string;
  created_timestamp: number;
  command: string[];
}

export interface ContainerStats {
  cpu_percent: number;
  memory_usage: number;
  memory_limit: number;
  memory_percent: number;
  network_rx: number;
  network_tx: number;
}

export interface Image {
  id: string;
  id_full: string;
  tags: string[];
  labels: Record<string, string>;
  created: string;
  size: number;
  virtual_size: number;
}

export interface Volume {
  name: string;
  driver: string;
  mountpoint: string;
  scope: string;
  created: string;
}

export interface Network {
  id: string;
  id_full: string;
  name: string;
  driver: string;
  scope: string;
  subnet: string;
  gateway: string;
  containers: string[];
}

export interface Stats {
  containers: {
    total: number;
    running: number;
    stopped: number;
  };
  images: {
    total: number;
    total_size: number;
  };
  volumes: {
    total: number;
  };
  networks: {
    total: number;
  };
  resources: {
    cpu_percent: number;
    memory_usage: number;
    memory_limit: number;
    memory_percent: number;
  };
}

class DockerAPI {
  private baseUrl: string;
  private credentials: string;

  constructor() {
    this.baseUrl = API_BASE;
    const username = process.env.NEXT_PUBLIC_USERNAME || 'admin';
    const password = process.env.NEXT_PUBLIC_PASSWORD || 'admin';
    this.credentials = btoa(`${username}:${password}`);
  }

  private async fetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${this.credentials}`,
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(error.detail || 'Request failed');
    }

    return response.json();
  }

  async getStats(): Promise<Stats> {
    return this.fetch<Stats>('/api/stats');
  }

  async getContainers(): Promise<{ containers: Container[]; total: number; running: number; stopped: number }> {
    return this.fetch<{ containers: Container[]; total: number; running: number; stopped: number }>('/api/containers');
  }

  async getContainer(id: string): Promise<Container> {
    return this.fetch<Container>(`/api/containers/${id}`);
  }

  async startContainer(id: string): Promise<{ success: boolean; message: string }> {
    return this.fetch(`/api/containers/${id}/start`, { method: 'POST' });
  }

  async stopContainer(id: string): Promise<{ success: boolean; message: string }> {
    return this.fetch(`/api/containers/${id}/stop`, { method: 'POST' });
  }

  async restartContainer(id: string): Promise<{ success: boolean; message: string }> {
    return this.fetch(`/api/containers/${id}/restart`, { method: 'POST' });
  }

  async removeContainer(id: string, force: boolean = false): Promise<{ success: boolean; message: string }> {
    return this.fetch(`/api/containers/${id}?force=${force}`, { method: 'DELETE' });
  }

  async getContainerLogs(id: string, tail: number = 100): Promise<{ container_id: string; logs: string }> {
    return this.fetch(`/api/containers/${id}/logs?tail=${tail}`);
  }

  async getContainerStats(id: string): Promise<ContainerStats> {
    return this.fetch<ContainerStats>(`/api/containers/${id}/stats`);
  }

  async getImages(): Promise<{ images: Image[]; total: number }> {
    return this.fetch<{ images: Image[]; total: number }>('/api/images');
  }

  async removeImage(id: string, force: boolean = false): Promise<{ success: boolean; message: string }> {
    return this.fetch(`/api/images/${id}?force=${force}`, { method: 'DELETE' });
  }

  async pullImage(name: string, tag: string = 'latest'): Promise<{ success: boolean; image?: Image; error?: string }> {
    return this.fetch('/api/images/pull', {
      method: 'POST',
      body: JSON.stringify({ name, tag }),
    });
  }

  async getVolumes(): Promise<{ volumes: Volume[]; total: number }> {
    return this.fetch<{ volumes: Volume[]; total: number }>('/api/volumes');
  }

  async removeVolume(name: string, force: boolean = false): Promise<{ success: boolean; message: string }> {
    return this.fetch(`/api/volumes/${name}?force=${force}`, { method: 'DELETE' });
  }

  async createVolume(name: string, driver: string = 'local'): Promise<{ success: boolean; volume?: Volume }> {
    return this.fetch('/api/volumes', {
      method: 'POST',
      body: JSON.stringify({ name, driver }),
    });
  }

  async getNetworks(): Promise<{ networks: Network[]; total: number }> {
    return this.fetch<{ networks: Network[]; total: number }>('/api/networks');
  }

  async removeNetwork(id: string): Promise<{ success: boolean; message: string }> {
    return this.fetch(`/api/networks/${id}`, { method: 'DELETE' });
  }

  async createNetwork(name: string, driver: string = 'bridge'): Promise<{ success: boolean; network?: Network }> {
    return this.fetch('/api/networks', {
      method: 'POST',
      body: JSON.stringify({ name, driver }),
    });
  }

  getWebSocketUrl(path: string): string {
    const wsBase = this.baseUrl.replace('http://', 'ws://').replace('https://', 'wss://');
    return `${wsBase}${path}`;
  }
}

export const dockerAPI = new DockerAPI();
