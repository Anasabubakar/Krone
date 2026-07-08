"use client";

import React, { useState } from 'react';
import Link from 'next/link';

export default function OnboardingStep2Page() {
  const [selected, setSelected] = useState('Product');

  const options = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'Operations'];

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col items-center justify-center p-4 md:p-10 font-body-md antialiased">
      <div className="w-full max-w-2xl bg-surface-container-lowest border-2 border-primary rounded-xl p-8 md:p-12 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform">
        {/* Progress Indicator */}
        <div className="flex items-center gap-2 mb-12">
          <div className="h-2 flex-1 bg-primary rounded-full"></div>
          <div className="h-2 flex-1 bg-primary rounded-full"></div>
          <div className="h-2 flex-1 bg-surface-container-highest rounded-full"></div>
          <div className="h-2 flex-1 bg-surface-container-highest rounded-full"></div>
        </div>

        <div className="text-center mb-10">
          <h1 className="text-headline-xl text-primary mb-4">Defining your focus</h1>
          <p className="text-body-lg text-on-surface-variant">What do you want to be known for?</p>
        </div>

        {/* Selection Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-12">
          {options.map((option) => (
            <button 
              key={option}
              onClick={() => setSelected(option)}
              className={`flex items-center justify-center px-6 py-4 rounded-full border-2 border-primary transition-all duration-200 focus:outline-none ${
                selected === option 
                  ? 'bg-primary text-on-primary ring-2 ring-secondary' 
                  : 'bg-surface-container-lowest text-primary hover:bg-surface-container-high'
              }`}
            >
              <span className="font-label-bold text-label-bold">{option}</span>
            </button>
          ))}
        </div>

        {/* Action Area */}
        <div className="flex justify-between items-center mt-8 pt-8 border-t-2 border-primary">
          <Link 
            href="/onboarding" 
            className="font-label-bold text-label-bold text-outline hover:text-primary transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined">arrow_back</span> Back
          </Link>
          <Link 
            href="/dashboard" 
            className="bg-primary text-on-primary px-8 py-4 rounded-full font-label-bold text-label-bold hover:opacity-90 active:scale-95 transition-all flex items-center gap-2"
          >
            Next <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
