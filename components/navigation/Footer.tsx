'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { name: 'Journeys', href: '/journeys' },
  { name: 'Map', href: '/map' },
  { name: 'About', href: '/about' },
  { name: 'Admin', href: '/admin' },
];

const FLAG_COLORS = ['#2461B8', '#F8F5EC', '#D13A2E', '#25805A', '#F6BC25'];

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className="bg-[#0B1E3A] text-white">
      <div className="flex h-3" aria-hidden="true">
        {FLAG_COLORS.map((color) => (
          <span key={color} className="flex-1" style={{ background: color }} />
        ))}
      </div>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div>
          <p className="font-poster text-3xl sm:text-4xl max-w-md leading-tight">Places I&apos;ve been. Moments I&apos;ve kept.</p>
          <p className="mt-6 text-white/75">© {new Date().getFullYear()} Sonu Sharma</p>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-2 font-medium">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="py-2 hover:underline underline-offset-8">
              {link.name}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
