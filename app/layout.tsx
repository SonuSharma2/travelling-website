import type { Metadata } from 'next';
import { Playfair_Display, Inter, Rozha_One } from 'next/font/google';
import './globals.css';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';
import 'yet-another-react-lightbox/plugins/captions.css';
import SmoothScrollProvider from '@/components/providers/SmoothScrollProvider';
import Header from '@/components/navigation/Header';
import Footer from '@/components/navigation/Footer';
import CustomCursor from '@/components/ui/CustomCursor';

// Elegant editorial serif for poetic headlines and titles
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
});

// Modern, crisp, clean sans-serif font for UI and reading copy
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

// Poster face drawn for both Latin and Devanagari, so Nepali and English names match
const rozha = Rozha_One({
  subsets: ['latin', 'devanagari'],
  variable: '--font-rozha',
  display: 'swap',
  weight: '400',
});

export const metadata: Metadata = {
  title: 'Somewhere, I Left a Piece of Me — Personal Travel Journal',
  description:
    'A collection of places, moments, and stories from the roads I’ve travelled. Documenting Himalayan peaks, ancient trade canyons, and quiet lakeside mornings.',
  keywords: ['travel journal', 'personal travel diary', 'nepal journeys', 'pokhara', 'mustang', 'namche bazaar', 'kathmandu'],
  authors: [{ name: 'Sonu Sharma' }],
  openGraph: {
    title: 'Somewhere, I Left a Piece of Me — Personal Travel Journal',
    description:
      'A collection of places, moments, and stories from the roads I’ve travelled.',
    url: 'https://traveljournal.com',
    siteName: 'My Travel Journal',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
        width: 1200,
        height: 630,
        alt: 'Annapurna sunrise over Phewa Lake',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${rozha.variable} font-sans antialiased selection:bg-[#C47D3B] selection:text-white`}
    >
      <body className="min-h-screen bg-[#FAF8F5] text-[#141518] flex flex-col font-sans relative">
        <CustomCursor />
        <SmoothScrollProvider>
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
