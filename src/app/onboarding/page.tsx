"use client";

import React from 'react';
import Link from 'next/link';

export default function OnboardingWelcomePage() {
  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col font-body-md antialiased selection:bg-secondary selection:text-on-secondary">
      <main className="flex-grow flex items-center justify-center p-4 md:p-10">
        <div className="max-w-2xl w-full">
          <header className="mb-12 text-center md:text-left">
            <h1 className="text-headline-xl text-primary mb-4">Let&apos;s get your career in sync.</h1>
            <p className="text-body-lg text-on-surface-variant max-w-xl">
              Krone works best when it can see what you&apos;re building. Pick a place to start.
            </p>
          </header>
          
          <div className="bg-surface-container-lowest border-2 border-primary rounded-xl p-gutter shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-surface-variant">
              <span className="bg-primary text-on-primary w-8 h-8 rounded-full flex items-center justify-center font-label-bold text-label-bold">1</span>
              <h2 className="text-title-md text-primary">Connect your first service</h2>
            </div>
            
            <div className="space-y-4">
              {[
                { 
                  name: "GitHub", 
                  desc: "Repositories, Commits, PRs", 
                  icon: "code",
                  href: "/onboarding/step-2" 
                },
                { 
                  name: "LinkedIn", 
                  desc: "Experience, Connections, Posts", 
                  icon: "work",
                  href: "/onboarding/step-2" 
                },
                { 
                  name: "Figma", 
                  desc: "Designs, Prototypes, Comments", 
                  icon: "design_services",
                  href: "/onboarding/step-2" 
                },
              ].map((service, idx) => (
                <Link 
                  key={idx} 
                  href={service.href} 
                  className="w-full group flex items-center justify-between p-4 border-2 border-primary rounded-full hover:bg-surface-container transition-colors duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-surface-container-highest rounded-full flex items-center justify-center border-2 border-primary">
                      <span className="material-symbols-outlined text-primary">{service.icon}</span>
                    </div>
                    <div className="text-left">
                      <span className="block text-title-md text-primary group-hover:text-secondary transition-colors">{service.name}</span>
                      <span className="block text-label-sm text-on-surface-variant">{service.desc}</span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </Link>
              ))}
            </div>
            
            <div className="mt-8 flex justify-center">
              <Link 
                href="/dashboard" 
                className="text-label-bold text-label-bold text-outline hover:text-primary transition-colors underline underline-offset-4"
              >
                Skip for now
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
