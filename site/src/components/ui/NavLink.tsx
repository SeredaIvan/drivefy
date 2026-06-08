'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

interface NavLinkProps {
  href: string;
  children: ReactNode | ((isActive: boolean) => ReactNode);
  className?: string;
  activeClassName?: string;
  exact?: boolean;
}

export const NavLink = ({ 
  href, 
  children, 
  className = "transition-colors", 
  activeClassName = "text-brand-accent",
  exact = true 
}: NavLinkProps) => {
  const pathname = usePathname();
  
  const isActive = exact 
    ? pathname === href 
    : pathname.startsWith(href);

  const content = typeof children === 'function' ? children(isActive) : children;

  return (
    <Link 
      href={href} 
      className={`${className} ${isActive ? activeClassName : 'hover:text-brand-accent'}`}
    >
      {content}
    </Link>
  );
};
