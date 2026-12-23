import type { Metadata } from 'next';
import { PlayOnView } from './play-on-view';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://hirmay.github.io'),
  title: 'Hirmay Sandesara | Tensor networks for fermions',
  description:
    'Hirmay Sandesara develops numerical methods for quantum many-body systems: tensor networks for interacting fermions and thermal states. Looking for a PhD position starting in Fall 2027.',
  authors: [{ name: 'Hirmay Sandesara' }],
  icons: { icon: '/favicon.svg' },
  keywords: [
    'Hirmay Sandesara',
    'tensor networks',
    'matrix product states',
    'quantum many-body physics',
    'quantum computing',
    'fermionic systems',
  ],
  openGraph: {
    title: 'Hirmay Sandesara | Tensor networks for fermions',
    description:
      'Numerical methods for quantum many-body systems, with a focus on tensor networks, fermionic dynamics, and PhD opportunities for Fall 2027.',
    type: 'website',
    url: 'https://hirmay.github.io',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'Hirmay Sandesara, tensor networks and quantum many-body systems',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hirmay Sandesara | Tensor networks for fermions',
    description:
      'Numerical methods for quantum many-body systems, with a focus on tensor networks, fermionic dynamics, and PhD opportunities for Fall 2027.',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <PlayOnView />
      </body>
    </html>
  );
}
