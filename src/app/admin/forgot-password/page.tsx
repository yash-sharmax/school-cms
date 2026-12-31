'use client';
import { useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
export default function ForgotPasswordPage(){
 const [email,setEmail]=useState(''); const [msg,setMsg]=useState(''); const [loading,setLoading]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setLoading(true);setMsg('');
  const supabase=getBrowserClient();
  const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:`${window.location.origin}/auth/callback?next=/admin/reset-password`});
  setLoading(false);
  setMsg(error?'Reset email could not be sent. Please check the email and try again.':'If this email is registered, a password reset link has been sent. Please check your inbox (and spam folder).');
 }
 const inputCls='w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-600/40 focus:border-navy-600';
 return <div className="min-h-screen flex items-center justify-center px-4 texture-dots"><form onSubmit={submit} className="bg-white rounded-2xl shadow-lift w-full max-w-md p-7 sm:p-9">
 <p className="text-saffron-dark font-bold tracking-[0.22em] text-xs uppercase">Secure Area</p>
 <h1 className="font-display font-extrabold text-3xl text-navy-900 mt-2">Forgot Password</h1>
 <p className="text-slate-500 text-sm mt-2">Enter your admin email. We will send you a link to set a new password.</p>
 <div className="mt-6"><label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
 <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className={inputCls} placeholder="admin@school.in" autoComplete="email"/></div>
 {msg&&<p className="mt-4 text-sm font-semibold text-navy-700">{msg}</p>}
 <button disabled={loading} className="mt-6 w-full bg-navy-700 hover:bg-navy-800 text-white font-semibold py-3 rounded-lg shadow-soft disabled:opacity-60">{loading?'Sending…':'Send Reset Link'}</button>
 <a href="/admin/login" className="block text-center text-sm font-semibold text-navy-700 mt-4 hover:underline">← Back to login</a>
 </form></div>;
}
