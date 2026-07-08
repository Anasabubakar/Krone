"use client";

import React from 'react';
import { Sidebar } from './Sidebar';
import { Logo } from '@/components/ui/Logo';
import { BellIcon, UserRoundIcon, SearchIcon, LogoutIcon } from '@animateicons/react/lucide';
import { useRouter } from 'next/navigation';
import { logout } from '@/lib/api';

interface InternalLayoutProps {
  children: React.ReactNode;
  title: string;
  description: string;
}

export const InternalLayout = ({ children, title, description }: InternalLayoutProps) => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/auth/signin');
      router.refresh();
    } catch {
      router.push('/auth/signin');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex antialiased">
      <Sidebar />

      <main className="flex-1 md:ml-64 flex flex-col min-h-screen relative pb-24 md:pb-0">
        {/* Mobile TopAppBar */}
        <header className="md:hidden flex justify-between items-center px-4 w-full bg-surface h-20 z-40 fixed top-0 border-b-2 border-primary">
          <div className="flex items-center gap-2">
            <Logo height={24} width={24} />
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-black text-primary">Krone</h1>
          </div>
          <div className="flex gap-2">
            <button className="text-primary">
              <BellIcon size={24} />
            </button>
            <button className="text-primary">
              <UserRoundIcon size={24} />
            </button>
            <button onClick={handleLogout} className="text-primary flex items-center gap-1 px-3 py-1 rounded-full hover:bg-surface-container-highest transition-colors">
              <LogoutIcon size={20} />
              <span className="font-label-sm text-label-sm">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Desktop Header */}
        <header className="hidden md:flex justify-between items-end px-10 pt-12 pb-6 w-full">
          <div>
            <h2 className="font-headline-xl text-headline-xl text-primary tracking-tighter">{title}</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-2">{description}</p>
          </div>
          <div className="flex gap-4 items-center">
            <div className="relative bg-surface-container-low rounded-full px-4 py-2 flex items-center gap-2 border-2 border-primary focus-within:ring-2 focus-within:ring-secondary">
              <span className="text-on-surface-variant"><SearchIcon size={20} /></span>
              <input
                className="bg-transparent border-none focus:ring-0 text-body-md w-48 outline-none"
                placeholder="Search..."
                type="text"
              />
            </div>
            <button className="w-10 h-10 rounded-full bg-surface-container-low border-2 border-primary flex items-center justify-center hover:bg-surface-container-highest transition-colors">
              <span className="text-primary"><BellIcon size={20} /></span>
            </button>
            <button className="w-10 h-10 rounded-full bg-surface-container-low border-2 border-primary flex items-center justify-center hover:bg-surface-container-highest transition-colors">
              <span className="text-primary"><UserRoundIcon size={20} /></span>
            </button>
          </div>
        </header>

        <div className="p-4 md:p-10 pt-24 md:pt-0 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
};
