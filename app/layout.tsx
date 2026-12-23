import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/baloo-2';
import '@fontsource/rozha-one';
import '@fontsource/yatra-one';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

const title = 'KalaVerse · Kathputli Duet Studio';
const description = 'Make an eight-second puppet duet inspired by Rajasthan. Turn the same gestures into music and a printable pattern.';
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const image = host
  ? `https://${host}/kalaverse.jpg`
  : 'https://raw.githubusercontent.com/sajalgoyal007/PUPPET/main/public/kalaverse.jpg';

export const metadata: Metadata = {
  title,
  description,
  icons: { icon: '/mark.svg' },
  openGraph: {
    title, description, type: 'website', siteName: 'KalaVerse',
    images: [{ url: image, width: 1200, height: 630, alt: 'Raja and Rani with the radial print of their duet' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full"
    >
      <body className="h-full min-h-screen">{children}</body>
    </html>
  );
}
