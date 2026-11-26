import type { Metadata } from 'next';
import { Inter, Fraunces, Noto_Naskh_Arabic } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ['arabic'],
  variable: '--font-arabic',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://ikssust.org'),
  title: {
    template: '%s | IKSS — Islamic Knowledge Seekers of SUST',
    default: 'IKSS — Islamic Knowledge Seekers of SUST',
  },
  description:
    'A dawah-oriented, social, and non-political platform at Shahjalal University of Science and Technology. Seeking Knowledge, Living Faith.',
  keywords: [
    'IKSS',
    'SUST',
    'Islamic Knowledge Seekers',
    'Shahjalal University of Science and Technology',
    'University Community',
    'Dawah',
    'Student Organization',
  ],
  authors: [{ name: 'IKSS', url: 'https://ikssust.org' }],
  creator: 'IKSS',
  publisher: 'IKSS',
  robots:
    'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
  openGraph: {
    title: {
      template: '%s | IKSS — Islamic Knowledge Seekers of SUST',
      default: 'IKSS — Islamic Knowledge Seekers of SUST',
    },
    description:
      'A dawah-oriented, social, and non-political platform at Shahjalal University of Science and Technology. Seeking Knowledge, Living Faith.',
    url: 'https://ikssust.org',
    siteName: 'IKSS — Islamic Knowledge Seekers of SUST',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'IKSS — Islamic Knowledge Seekers of SUST',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: {
      template: '%s | IKSS — Islamic Knowledge Seekers of SUST',
      default: 'IKSS — Islamic Knowledge Seekers of SUST',
    },
    description:
      'A dawah-oriented, social, and non-political platform at Shahjalal University of Science and Technology. Seeking Knowledge, Living Faith.',
    images: ['/og-image.png'],
    creator: '@IKSSUST',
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
      className={`${inter.variable} ${fraunces.variable} ${notoNaskhArabic.variable}`}
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
