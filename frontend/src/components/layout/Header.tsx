'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { NAVIGATION_LINKS } from '@/lib/constants';

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-200 shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 flex-shrink-0">
            <div className="w-8 h-8 bg-hcu-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">HCU</span>
            </div>
            <span className="text-lg font-semibold text-gray-900 hidden sm:inline">HCU Nyilvántartás</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {NAVIGATION_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-700 hover:text-hcu-primary transition-colors font-medium text-sm"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated && user ? (
              <>
                <Link
                  href="/portal/dashboard"
                  className="text-gray-700 hover:text-hcu-primary transition-colors text-sm"
                >
                  {user.firstName}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label="Kijelentkezés"
                >
                  <LogOut size={18} />
                  <span className="text-sm">Kijelentkezés</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="flex items-center space-x-1 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <LogIn size={18} />
                  <span className="text-sm">Bejelentkezés</span>
                </Link>
                <Link
                  href="/auth/register"
                  className="px-4 py-2 bg-hcu-primary text-white rounded-lg hover:bg-opacity-90 transition-colors text-sm font-medium"
                >
                  Regisztráció
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Menü"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-4 border-t border-gray-200 space-y-2">
            {NAVIGATION_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-2 border-t border-gray-200 space-y-2">
              {isAuthenticated && user ? (
                <>
                  <Link
                    href="/portal/dashboard"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Saját felület
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Kijelentkezés
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Bejelentkezés
                  </Link>
                  <Link
                    href="/auth/register"
                    className="block px-4 py-2 bg-hcu-primary text-white rounded-lg hover:bg-opacity-90 transition-colors text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Regisztráció
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
