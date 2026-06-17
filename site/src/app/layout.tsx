import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { StoreProvider } from '@/components/StoreProvider';
import { AuthInitializer } from '@/components/AuthInitializer';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

import { HeaderWrapper } from '@/components/HeaderWrapper';
import { Footer } from '@/components/Footer';
import { Suspense } from 'react';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'Drivefy',
  description: 'Car Rental Management System',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const hasToken = cookieStore.has('token');

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}
        suppressHydrationWarning
      >
        <StoreProvider>
          <AuthInitializer initialHasToken={hasToken}>
            <HeaderWrapper>
              <Header />
            </HeaderWrapper>
            {/* Footer lives inside the same Suspense boundary as <main>: otherwise
                it paints while main is still empty and then jumps to the bottom when
                the page streams in — a large cumulative layout shift (CLS). */}
            <Suspense fallback={null}>
              <main className="flex-1 overflow-x-hidden">{children}</main>
              <Footer />
            </Suspense>
          </AuthInitializer>
        </StoreProvider>
      </body>
    </html>
  );
}
