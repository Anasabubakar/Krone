"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/ui/Logo';
import { login, ApiError } from '@/lib/api';
import { MailIcon, LockIcon, MoveRightIcon } from '@animateicons/react/lucide';

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.status === 401 ? 'Invalid email or password.' : err.message);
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
          <p className="text-body-md text-on-surface-variant">Welcome back</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {error && (
            <div className="bg-error-container text-on-error-container border-2 border-error rounded-lg px-4 py-3 text-label-sm">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="font-label-bold text-label-bold text-primary uppercase tracking-widest">Email</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline"><MailIcon size={20} /></span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            className="bg-primary text-on-primary py-4 rounded-full font-label-bold text-label-bold uppercase tracking-widest hover:bg-surface-tint transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing In...' : <>Sign In <MoveRightIcon size={20} /></>}
          </button>
        </form>

        <div className="mt-8 flex flex-col items-center gap-4 text-center">
          <Link href="/auth/forgot-password" className="text-label-sm text-label-sm text-outline hover:text-primary transition-colors">
            Forgot Password?
          </Link>
          <div className="flex items-center gap-2 text-label-sm text-label-sm text-on-surface-variant">
            <span>Don&apos;t have an account?</span>
            <Link href="/auth/signup" className="text-primary font-label-bold hover:underline">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
