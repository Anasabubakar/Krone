"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/ui/Logo';
import { register, ApiError } from '@/lib/api';
import { UserIcon, MailIcon, LockIcon, GlobeIcon, CodeIcon } from '@animateicons/react/lucide';

export default function SignUpPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(formData.email, formData.password, formData.fullName);
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex items-center justify-center p-4 md:p-10 font-body-md antialiased">
      <div className="w-full max-w-md bg-surface-container-lowest border-2 border-primary rounded-xl p-8 md:p-12 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex flex-col items-center text-center mb-10">
          <Logo height={48} width={48} className="mb-6" />
          <h1 className="text-headline-lg text-primary font-black tracking-tighter mb-2">KRONE</h1>
          <p className="text-body-md text-on-surface-variant">Let&apos;s build your identity</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {error && (
            <div className="bg-error-container text-on-error-container border-2 border-error rounded-lg px-4 py-3 text-label-sm">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="font-label-bold text-label-bold text-primary uppercase tracking-widest">Full Name</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline"><UserIcon size={20} /></span>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full bg-surface-container-low border-2 border-primary rounded-full py-3 pl-12 pr-6 text-primary focus:outline-none focus:ring-2 focus:ring-secondary transition-all"
                placeholder="Alex Mercer"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-label-bold text-label-bold text-primary uppercase tracking-widest">Email Address</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline"><MailIcon size={20} /></span>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-surface-container-low border-2 border-primary rounded-full py-3 pl-12 pr-6 text-primary focus:outline-none focus:ring-2 focus:ring-secondary transition-all"
                placeholder="email@example.com"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-label-bold text-label-bold text-primary uppercase tracking-widest">Password</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline"><LockIcon size={20} /></span>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full bg-surface-container-low border-2 border-primary rounded-full py-3 pl-12 pr-6 text-primary focus:outline-none focus:ring-2 focus:ring-secondary transition-all"
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-on-primary py-4 rounded-full font-label-bold text-label-bold uppercase tracking-widest hover:bg-surface-tint transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Account...' : 'Start Your Sync'}
          </button>
        </form>

        <div className="mt-10 text-center">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px bg-outline-variant flex-1"></div>
            <span className="text-label-sm text-outline uppercase tracking-widest">or continue with</span>
            <div className="h-px bg-outline-variant flex-1"></div>
          </div>

          <div className="flex justify-center gap-4">
            <button className="p-3 border-2 border-primary rounded-full hover:bg-surface-container-high transition-colors">
              <span className="text-primary"><GlobeIcon size={20} /></span>
            </button>
            <button className="p-3 border-2 border-primary rounded-full hover:bg-surface-container-high transition-colors">
              <span className="text-primary"><CodeIcon size={20} /></span>
            </button>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-label-sm text-on-surface-variant">
            Already have an account?{' '}
            <Link href="/auth/signin" className="text-primary font-label-bold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
