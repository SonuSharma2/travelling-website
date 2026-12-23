'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { name: 'Journeys', href: '/journeys' },
  { name: 'Map', href: '/map' },
  { name: 'About', href: '/about' },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 30);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // The admin has its own header
  if (pathname.startsWith('/admin')) return null;

  const overPicture = (pathname === '/' || pathname.startsWith('/journeys/')) && !isScrolled && !menuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        overPicture ? 'bg-gradient-to-b from-[#0B1E3A]/70 to-transparent text-white' : 'bg-[#F8F5EC] text-[#0B1E3A]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="font-poster text-xl" onClick={() => setMenuOpen(false)}>
          Sonu Sharma
        </Link>

        <nav className="hidden md:flex items-center gap-8 font-medium">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              className="py-2 border-b-2 border-transparent hover:border-current aria-[current=page]:border-[#C2332A] transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden -mr-2 w-11 h-11 flex items-center justify-center"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="md:hidden h-[calc(100dvh-4rem)] px-5 pt-8 flex flex-col gap-4 font-poster text-4xl">
          {[{ name: 'Home', href: '/' }, ...NAV_LINKS].map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="py-2">
              {link.name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
