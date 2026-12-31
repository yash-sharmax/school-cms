'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const supabase = getBrowserClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError('Login failed: the email or password is incorrect. Please try again.');
      return;
    }
    router.push('/admin');
    router.refresh();
  }


  return (
    <div className="min-h-screen flex items-center justify-center px-4 texture-dots">
      <Card className="w-full max-w-md p-7 sm:p-9 shadow-lift"><form onSubmit={handleLogin}>
        <p className="text-saffron-dark font-bold tracking-[0.22em] text-xs uppercase">
          Secure Area
        </p>
        <h1 className="font-display font-extrabold text-3xl text-navy-900 mt-2">
          Admin Login
        </h1>
        <p className="text-slate-500 text-sm mt-2">
          For authorised school administrators only.
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <Label>Email</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
             
              placeholder="admin@school.in"
              autoComplete="email"
            />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
             
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 text-clay font-semibold text-sm">{error}</p>
        )}

        <Button type="submit" size="lg" disabled={loading} className="mt-6 w-full">
          {loading ? 'Checking…' : 'Login →'}
        </Button>
        <a href="/admin/forgot-password" className="block text-center text-sm font-semibold text-navy-700 mt-4 hover:underline">
          Forgot password?
        </a>
        <a href="/" className="block text-center text-sm font-semibold text-navy-700 mt-2 hover:underline">
          ← Back to website
        </a>
      </form></Card>
    </div>
  );
}
