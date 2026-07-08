"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import {
  BrainIcon,
  WifiSyncIcon,
  ShieldCheckIcon,
  MoveRightIcon,
} from '@animateicons/react/lucide';
export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col font-hanken text-on-background selection:bg-secondary selection:text-on-secondary">
      {/* Top Navigation */}
      <header 
        className={`fixed top-0 left-0 w-full h-20 z-50 bg-background/90 backdrop-blur-md flex justify-between items-center px-4 md:px-10 border-b-2 transition-all duration-300 ${
          isScrolled ? 'border-primary' : 'border-transparent'
        }`}
      >
        <div className="flex items-center gap-4">
          <Logo height={32} width={32} />
          <span className="text-headline-lg font-black tracking-tighter text-primary">KRONE</span>
        </div>
        
        <nav className="hidden md:flex gap-8">
          <a 
            href="#how-it-works" 
            className="text-label-bold text-secondary-fixed-dim hover:text-primary transition-colors uppercase tracking-widest"
          >
            How it Works
          </a>
          <a 
            href="#features" 
            className="text-label-bold text-secondary-fixed-dim hover:text-primary transition-colors uppercase tracking-widest"
          >
            Features
          </a>
        </nav>
        
        <div className="flex items-center gap-4">
          <Link href="/auth/signin" className="hidden md:block text-label-bold text-primary hover:bg-surface-variant px-6 py-3 rounded-full transition-colors uppercase tracking-widest text-center">
            Log In
          </Link>
          <Link href="/auth/signup" className="bg-primary text-on-primary text-label-bold px-6 py-3 rounded-full hover:bg-primary-fixed-variant transition-colors uppercase tracking-widest text-center">
            Get Started
          </Link>
        </div>
      </header>

      <main className="flex-grow pt-32 pb-20 px-4 md:px-10 max-w-container-max mx-auto w-full">
        {/* Hero Section */}
        <section className="flex flex-col items-center text-center py-20 md:py-32">
          <h1 className="text-headline-xl md:text-[80px] md:leading-[88px] font-extrabold tracking-tighter text-primary max-w-4xl mb-6">
            Your career, updated everywhere.
          </h1>
          <p className="text-body-lg text-on-surface-variant max-w-2xl mb-12">
            Krone is your AI Chief of Staff. It learns your professional narrative, organizes your achievements, and syncs your profile across the web. Calm, precise, and always working for you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link href="/auth/signup" className="bg-primary text-on-primary text-title-md px-10 py-5 rounded-full hover:bg-primary-fixed-variant transition-transform hover:-translate-y-1 active:translate-y-0 w-full sm:w-auto shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-center">
              Start Your Sync
            </Link>
            <button className="bg-surface text-primary border-2 border-primary text-title-md px-10 py-5 rounded-full hover:bg-surface-variant transition-transform hover:-translate-y-1 active:translate-y-0 w-full sm:w-auto">
              See How It Works
            </button>
          </div>
        </section>

        {/* Bento Grid / Features */}
        <section className="py-20" id="features">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
            {/* Feature 1: Career Memory */}
            <div className="col-span-1 md:col-span-8 bg-surface rounded-[3rem] p-8 md:p-12 border-2 border-primary relative overflow-hidden flex flex-col justify-between min-h-[400px]">
              <div className="z-10 relative max-w-md">
                <div className="bg-secondary-fixed text-on-secondary-fixed w-12 h-12 rounded-full flex items-center justify-center mb-6 border-2 border-primary">
                  <BrainIcon size={24} color="currentColor" />
                </div>
                <h2 className="text-headline-lg text-primary mb-4">Career Memory</h2>
                <p className="text-body-md text-on-surface-variant">
                  Drop in your notes, project links, and performance reviews. Krone builds a continuous, searchable timeline of your professional value.
                </p>
              </div>
              {/* Decorative element */}
              <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-surface-container-high rounded-full border-2 border-primary flex items-center justify-center opacity-50">
                <div className="w-48 h-48 bg-surface-variant rounded-full border-2 border-primary"></div>
              </div>
            </div>

            {/* Feature 2: Auto-Sync */}
            <div className="col-span-1 md:col-span-4 bg-primary text-on-primary rounded-[3rem] p-8 md:p-12 border-2 border-primary flex flex-col justify-between min-h-[400px]">
              <div>
<div className="bg-tertiary-fixed text-on-tertiary-fixed w-12 h-12 rounded-full flex items-center justify-center mb-6 border-2 border-on-primary">
                   <WifiSyncIcon size={24} color="currentColor" />
                 </div>
                <h2 className="text-headline-lg mb-4 text-on-primary">Auto-Sync</h2>
                <p className="text-body-md text-primary-fixed-dim">
                  Update Krone once. It automatically drafts the perfect updates for your resume, LinkedIn, and bio.
                </p>
              </div>
            </div>

            {/* Feature 3: Absolute Privacy */}
            <div className="col-span-1 md:col-span-4 bg-surface rounded-[3rem] p-8 md:p-12 border-2 border-primary flex flex-col justify-between min-h-[400px]">
              <div>
                <div className="bg-error-container text-on-error-container w-12 h-12 rounded-full flex items-center justify-center mb-6 border-2 border-primary">
                  <ShieldCheckIcon size={24} color="currentColor" />
                </div>
                <h2 className="text-headline-lg text-primary mb-4">Absolute Privacy</h2>
                <p className="text-body-md text-on-surface-variant">
                  Your data is isolated and encrypted. Krone works only for you, never sharing your strategies or contacts.
                </p>
              </div>
            </div>

            {/* Feature 4: Dashboard */}
            <div className="col-span-1 md:col-span-8 bg-surface-container-low rounded-[3rem] p-8 md:p-12 border-2 border-primary flex flex-col md:flex-row items-center gap-8 min-h-[400px]">
              <div className="flex-1">
                <h2 className="text-headline-lg text-primary mb-4">One Clean View</h2>
                <p className="text-body-md text-on-surface-variant mb-6">
                  No clutter. No complex settings. Just a beautifully organized dashboard of your professional life, built on neo-brutalist principles of clarity.
                </p>
<button className="text-label-bold text-primary flex items-center gap-2 hover:text-secondary transition-colors uppercase tracking-widest">
                   Explore Interface <MoveRightIcon size={20} color="currentColor" />
                 </button>
              </div>
              <div className="flex-1 w-full relative">
                <div className="bg-surface w-full h-48 rounded-xl border-2 border-primary shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col p-4">
                  <div className="h-4 w-1/3 bg-surface-variant rounded mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-2 w-full bg-surface-container-highest rounded"></div>
                    <div className="h-2 w-5/6 bg-surface-container-highest rounded"></div>
                    <div className="h-2 w-4/6 bg-surface-container-highest rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Simple CTA Section */}
        <section className="py-20 text-center flex flex-col items-center">
          <div className="w-full max-w-3xl bg-primary text-on-primary rounded-[4rem] p-12 md:p-20 border-2 border-primary shadow-[12px_12px_0px_0px_rgba(28,27,27,0.2)]">
            <h2 className="text-headline-xl md:text-[56px] font-extrabold tracking-tighter mb-6">Ready for clarity?</h2>
            <p className="text-body-lg text-primary-fixed-dim mb-10 max-w-xl mx-auto">
              Join the professionals who let Krone handle the details while they focus on the big picture.
            </p>
            <Link href="/auth/signup" className="bg-surface text-primary text-title-md px-12 py-5 rounded-full hover:bg-secondary-fixed transition-transform hover:-translate-y-1 active:translate-y-0 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-center">
              Create Your Profile
            </Link>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="bg-surface border-t-2 border-primary py-12 px-4 md:px-10">
        <div className="max-w-container-max mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <Logo height={24} width={24} />
            <span className="text-label-bold text-primary tracking-widest uppercase">KRONE</span>
          </div>
          <nav className="flex gap-6">
            <a href="#" className="text-label-sm text-on-surface-variant hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="text-label-sm text-on-surface-variant hover:text-primary transition-colors">Terms</a>
            <a href="#" className="text-label-sm text-on-surface-variant hover:text-primary transition-colors">Contact</a>
          </nav>
          <div className="text-label-sm text-outline">
            © 2024 Krone. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
