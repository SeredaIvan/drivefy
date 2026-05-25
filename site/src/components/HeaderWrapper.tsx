'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Header } from './Header';

/**
 * A wrapper for the Header that hides it on specific routes, like /workspace.
 * Since Header is a Server Component, this wrapper allows us to use usePathname
 * to conditionally render it on the client side without converting Header itself to client.
 */
export const HeaderWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  
  // Hide main header for all workspace routes
  const isWorkspace = pathname?.startsWith('/workspace');

  return (
    <>
      {!isWorkspace && children}
    </>
  );
};
