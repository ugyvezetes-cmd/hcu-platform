'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import {
  Home,
  Briefcase,
  CheckCircle,
  TrendingUp,
  Settings,
  BarChart3,
  Users,
} from 'lucide-react';

export const Sidebar = () => {
  const pathname = usePathname();
  const { user } = useAuth();

  const navigationItems = [
    { href: '/portal/dashboard', label: 'Főoldal', icon: Home },
    { href: '/portal/projects', label: 'Projektek', icon: Briefcase },
    { href: '/portal/verification', label: 'Ellenőrzés', icon: CheckCircle },
    { href: '/portal/apport', label: 'Apport', icon: TrendingUp },
    { href: '/portal/statistics', label: 'Statisztikák', icon: BarChart3 },
  ];

  // Add admin items for admin users
  if (user?.role === 'ADMIN') {
    navigationItems.push(
      { href: '/portal/admin', label: 'Admin', icon: Settings },
      { href: '/portal/users', label: 'Felhasználók', icon: Users }
    );
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
      {/* Navigation */}
      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
        {navigationItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-4 py-2 rounded-lg transition-colors font-medium text-sm',
                isActive
                  ? 'bg-hcu-primary text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              )}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User Info */}
      {user && (
        <div className="px-4 py-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-hcu-primary rounded-lg flex items-center justify-center text-white font-semibold text-sm">
              {user.firstName.charAt(0)}
              {user.lastName.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
