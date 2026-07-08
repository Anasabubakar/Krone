"use client";

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/ui/Logo';
import { SidebarItem } from './SidebarItem';
import {
  HouseIcon,
  MessageCircleIcon,
  LinkedinIcon,
  GitForkIcon,
  BrainIcon,
  SettingsIcon,
  ShieldCheckIcon,
  LinkIcon,
  LayersIcon,
  LogoutIcon,
} from '@animateicons/react/lucide';
import { logout } from '@/lib/api';

export const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const menuItems = [
    { href: '/dashboard', icon: <HouseIcon size={20} />, label: 'Home' },
    { href: '/conversation', icon: <MessageCircleIcon size={20} />, label: 'Conversation' },
    { href: '/identity', icon: <LinkedinIcon size={20} />, label: 'Identity' },
    { href: '/timeline', icon: <GitForkIcon size={20} />, label: 'Timeline' },
    { href: '/memory', icon: <BrainIcon size={20} />, label: 'Memory' },
    { href: '/evidence', icon: <ShieldCheckIcon size={20} />, label: 'Evidence' },
    { href: '/workspace', icon: <LayersIcon size={20} />, label: 'Workspace' },
    { href: '/connectors', icon: <LinkIcon size={20} />, label: 'Connectors' },
    { href: '/settings', icon: <SettingsIcon size={20} />, label: 'Settings' },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/auth/signin');
      router.refresh();
    } catch {
      // Even if logout fails, clear and redirect
      router.push('/auth/signin');
      router.refresh();
    }
  };

  return (
    <nav className="hidden md:flex bg-background h-screen w-64 border-r-2 border-primary flex flex-col py-8 shrink-0 fixed top-0 left-0 z-50">
      <div className="px-10 mb-8">
        <div className="flex items-center gap-4">
          <Logo height={40} width={40} />
          <div>
            <h1 className="font-headline-lg text-headline-lg font-black tracking-tighter text-primary">Krone</h1>
            <p className="font-label-sm text-label-sm text-on-surface-variant">AI Chief of Staff</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 space-y-2">
        {menuItems.map((item) => (
          <SidebarItem
            key={item.href}
            {...item}
            active={pathname === item.href}
          />
        ))}
      </div>

      <div className="px-4 mt-auto space-y-2">
        <button className="w-full bg-primary text-on-primary rounded-full py-4 font-label-bold text-label-bold border-2 border-primary hover:bg-surface-container-highest hover:text-primary transition-colors flex items-center justify-center gap-2">
          <span className="text-xl">+</span>
          New Initiative
        </button>
        <button
          onClick={handleLogout}
          className="w-full bg-surface text-primary border-2 border-primary rounded-full py-4 font-label-bold text-label-bold hover:bg-surface-container-highest transition-colors flex items-center justify-center gap-2"
        >
          <LogoutIcon size={20} />
          Sign Out
        </button>
      </div>
    </nav>
  );
};
