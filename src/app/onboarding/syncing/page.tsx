"use client";

import React from 'react';

export default function OnboardingSyncingPage() {
  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col antialiased">
      <main className="flex-grow flex flex-col items-center justify-center px-4 md:px-10 py-12 relative overflow-hidden">
        {/* Subtle background texture */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.03]" 
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '32px 32px' }}
        ></div>
        
        <div className="w-full max-w-md mx-auto flex flex-col items-center text-center z-10">
          {/* Logo/Brand Anchor */}
          <div className="mb-12">
            <span className="font-headline-lg text-headline-lg font-black tracking-tighter text-primary">K</span>
          </div>
          
          {/* Progress Visual: Egg Shape */}
          <div className="relative w-64 h-64 mb-10 flex items-center justify-center">
            {/* Outer Border */}
            <div className="absolute inset-0 border-[3px] border-primary bg-surface-container-lowest opacity-20 rounded-[60%_40%_50%_50%/50%_60%_40%_50%]"></div>
            
            {/* Animated Inner Shape */}
            <div className="absolute inset-4 border-2 border-primary bg-surface shadow-[inset_0_0_0_2px_#000] overflow-hidden flex items-center justify-center animate-pulse rounded-[60%_40%_50%_50%/50%_60%_40%_50%]">
              <svg className="w-full h-full text-primary opacity-10 animate-spin" viewBox="0 0 100 100">
                <circle 
                  cx="50" cy="50" r="46" 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="4" 
                  strokeDasharray="289" 
                  strokeDashoffset="144" 
                  className="transition-all duration-1000"
                />
              </svg>
            </div>
            
            {/* Icon */}
            <div className="relative z-10 text-primary">
              <span className="material-symbols-outlined text-[48px]" style={{ fontVariationSettings: "'FILL' 1" }}>sync</span>
            </div>
          </div>
          
          {/* Typography */}
          <div className="space-y-4">
            <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">
              Krone is learning your history...
            </h1>
<p className="font-body-lg text-body-lg text-on-surface-variant max-w-sm mx-auto">
               We&apos;re finding your best work across 42 connections.
             </p>
          </div>
          
          {/* Connection Status */}
          <div className="mt-12 inline-flex items-center gap-3 px-6 py-3 bg-surface-container-lowest border-2 border-primary rounded-full">
            <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            <span className="font-label-bold text-label-bold text-primary">LinkedIn Connected</span>
          </div>
        </div>
      </main>
    </div>
  );
}
