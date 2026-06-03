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
import {Suspense} from "react";

export const metadata: Metadata = {
  title: 'Drivefy',
  description: 'Car Rental Management System',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
        <StoreProvider>
          <AuthInitializer>
            <HeaderWrapper>
              <Header />
            </HeaderWrapper>
            <Suspense fallback={null}>
              <main>{children}</main>
            </Suspense>
          </AuthInitializer>
        </StoreProvider>
      </body>
    </html>
  );
}
