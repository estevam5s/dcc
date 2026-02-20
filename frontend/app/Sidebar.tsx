'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Box, 
  Image, 
  HardDrive, 
  Network, 
  Settings 
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/containers', label: 'Containers', icon: Box },
  { href: '/images', label: 'Images', icon: Image },
  { href: '/volumes', label: 'Volumes', icon: HardDrive },
  { href: '/networks', label: 'Networks', icon: Network },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-docker-card border-r border-docker-border min-h-screen flex flex-col">
      <div className="p-6 border-b border-docker-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-docker-blue flex items-center justify-center">
            <Box className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Docker</h1>
            <p className="text-xs text-gray-400">Control Center</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/' && pathname.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-docker-blue text-white'
                      : 'text-gray-400 hover:bg-docker-border hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-docker-border">
        <div className="flex items-center gap-3 px-4 py-3 text-gray-400">
          <Settings className="w-5 h-5" />
          <span className="text-sm">v1.0.0</span>
        </div>
      </div>
    </aside>
  );
}
