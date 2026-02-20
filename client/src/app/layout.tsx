import type { Metadata } from 'next';
import { Providers } from '../components/Providers';
import Layout from '../components/Layout';
import './globals.css';

export const metadata: Metadata = {
  title: 'EDUCATE – Best courses to enrich your skills',
  description: 'Latest online learning system and material to help your knowledge grow.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
      </body>
    </html>
  );
}
