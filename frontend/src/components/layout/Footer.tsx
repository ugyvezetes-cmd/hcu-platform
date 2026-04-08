'use client';

import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-hcu-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">HCU</span>
              </div>
              <span className="text-white font-semibold">HCU Nyilvántartás</span>
            </div>
            <p className="text-sm text-gray-400">
              Az EU Szénkredites Szabályozási Keretrendszer (EU CRCF) alapján működő magyar szénkredit-nyilvántartás és tanúsítési platform.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-white font-semibold mb-4">Navigáció</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/public/registry" className="text-sm hover:text-white transition-colors">
                  Nyilvántartás
                </Link>
              </li>
              <li>
                <Link href="/public/projects" className="text-sm hover:text-white transition-colors">
                  Projektek
                </Link>
              </li>
              <li>
                <Link href="/public/statistics" className="text-sm hover:text-white transition-colors">
                  Statisztikák
                </Link>
              </li>
              <li>
                <Link href="/public/search" className="text-sm hover:text-white transition-colors">
                  Keresés
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold mb-4">Erőforrások</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/public/about" className="text-sm hover:text-white transition-colors">
                  Rólunk
                </Link>
              </li>
              <li>
                <a href="#" className="text-sm hover:text-white transition-colors">
                  Dokumentáció
                </a>
              </li>
              <li>
                <a href="#" className="text-sm hover:text-white transition-colors">
                  GYIK
                </a>
              </li>
              <li>
                <a href="#" className="text-sm hover:text-white transition-colors">
                  Támogatás
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Elérhetőség</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2">
                <Mail size={16} className="text-hcu-accent mt-0.5 flex-shrink-0" />
                <a href="mailto:ugyvezetes@tendlerbaut.hu" className="text-sm hover:text-white transition-colors">
                  ugyvezetes@tendlerbaut.hu
                </a>
              </li>
              <li className="flex items-start space-x-2">
                <Phone size={16} className="text-hcu-accent mt-0.5 flex-shrink-0" />
                <a href="tel:+36301234567" className="text-sm hover:text-white transition-colors">
                  +36 (30) 123-4567
                </a>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin size={16} className="text-hcu-accent mt-0.5 flex-shrink-0" />
                <span className="text-sm">Budapest, Magyarország</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 pt-8 mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-x-4">
              <a href="#" className="hover:text-white transition-colors">
                Adatvédelmi irányelvek
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Általános szerződési feltételek
              </a>
            </div>

            <div className="text-gray-500 md:text-right">
              <p>&copy; {currentYear} HCU Nyilvántartás. Minden jog fenntartva.</p>
              <p className="text-xs mt-1">EU CRCF hivatkozás: Ptk., Számviteli tv.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
