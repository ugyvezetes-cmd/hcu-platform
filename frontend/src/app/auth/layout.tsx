import { ReactNode } from 'react';
import Link from 'next/link';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-hcu-primary to-hcu-secondary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center mb-8">
          <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
            <span className="text-hcu-primary font-bold text-lg">HCU</span>
          </div>
        </Link>

        {/* Content */}
        {children}

        {/* Footer */}
        <p className="text-center text-white text-sm mt-6">
          <span className="text-gray-200">© {new Date().getFullYear()} HCU Nyilvántartás</span>
        </p>
      </div>
    </div>
  );
}
