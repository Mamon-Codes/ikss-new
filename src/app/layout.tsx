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
  title: 'IKSS — Islamic Knowledge Seekers of SUST',
  description:
    'A dawah-oriented, social, and non-political platform at Shahjalal University of Science and Technology. Seeking Knowledge, Living Faith.',
  keywords: [
    'IKSS',
    'SUST',
    'Islamic',
    'Knowledge',
    'University',
    'Community',
    'Dawah',
  ],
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
