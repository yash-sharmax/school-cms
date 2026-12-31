'use client';
import { useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
export default function ForgotPasswordPage(){
 const [email,setEmail]=useState(''); const [msg,setMsg]=useState(''); const [loading,setLoading]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setLoading(true);setMsg('');
  const supabase=getBrowserClient();
  const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:`${window.location.origin}/auth/callback?next=/admin/reset-password`});
  setLoading(false);
  setMsg(error?'Reset email could not be sent. Please check the email and try again.':'If this email is registered, a password reset link has been sent. Please check your inbox (and spam folder).');
 }
 return <div className="min-h-screen flex items-center justify-center px-4 texture-dots"><Card className="w-full max-w-md p-7 sm:p-9 shadow-lift"><form onSubmit={submit}>
 <p className="text-saffron-dark font-bold tracking-[0.22em] text-xs uppercase">Secure Area</p>
 <h1 className="font-display font-extrabold text-3xl text-navy-900 mt-2">Forgot Password</h1>
 <p className="text-slate-500 text-sm mt-2">Enter your admin email. We will send you a link to set a new password.</p>
 <div className="mt-6"><Label>Email</Label>
 <Input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@school.in" autoComplete="email"/></div>
 {msg&&<p className="mt-4 text-sm font-semibold text-navy-700">{msg}</p>}
 <Button type="submit" size="lg" disabled={loading} className="mt-6 w-full">{loading?'Sending…':'Send Reset Link'}</Button>
 <a href="/admin/login" className="block text-center text-sm font-semibold text-navy-700 mt-4 hover:underline">← Back to login</a>
 </form></Card></div>;
}
