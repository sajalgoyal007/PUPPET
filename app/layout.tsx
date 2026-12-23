import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/baloo-2';
import '@fontsource/rozha-one';
import '@fontsource/yatra-one';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'KalaVerse · Kathputli Duet Studio',
  description: 'Choreograph a puppet duet, make music with your gestures and turn Rajasthan-inspired kathputli into a motion print.',
  icons: { icon: '/mark.svg' },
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
