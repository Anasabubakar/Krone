import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface SidebarItemProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}

export const SidebarItem = ({ href, icon, label, active = false }: SidebarItemProps) => {
  return (
    <Link 
      href={href} 
      className={cn(
        "px-4 py-3 mx-2 flex items-center gap-3 transition-all duration-200 rounded-full scale-95 active:scale-90",
        active 
          ? "bg-primary text-on-primary" 
          : "text-on-surface-variant hover:text-primary hover:bg-surface-container-high"
      )}
    >
      <div className="flex items-center justify-center">
        {icon}
      </div>
      <span className="font-label-bold text-label-bold">{label}</span>
    </Link>
  );
};
