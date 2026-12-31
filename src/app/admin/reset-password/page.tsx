'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getBrowserClient } from '@/lib/supabase/browser';
export default function ResetPasswordPage(){
 const router=useRouter();
 const [password,setPassword]=useState(''); const [confirm,setConfirm]=useState('');
 const [msg,setMsg]=useState('Checking reset link…'); const [ready,setReady]=useState(false); const [loading,setLoading]=useState(false);
 useEffect(()=>{ (async()=>{
   const supabase=getBrowserClient();
   // Handle implicit/hash recovery links as well as PKCE callback session.
   if(window.location.hash.includes('access_token')){
     const p=new URLSearchParams(window.location.hash.slice(1));
     const at=p.get('access_token'); const rt=p.get('refresh_token');
     if(at&&rt) await supabase.auth.setSession({access_token:at,refresh_token:rt});
     window.history.replaceState(null,'',window.location.pathname);
   }
   const {data}=await supabase.auth.getUser();
   if(data.user){setReady(true);setMsg('');} else setMsg('This reset link is invalid or has expired. Please request a new link from Forgot Password.');
 })(); },[]);
 async function submit(e:React.FormEvent){e.preventDefault();
  if(password.length<8){setMsg('Password must be at least 8 characters.');return;}
  if(password!==confirm){setMsg('Passwords do not match.');return;}
  setLoading(true); const supabase=getBrowserClient();
  const {error}=await supabase.auth.updateUser({password});
  setLoading(false);
  if(error){setMsg('Password could not be updated. Please request a new reset link and try again.');return;}
  setMsg('Password updated successfully. Redirecting to admin…');
  setTimeout(()=>{router.push('/admin');router.refresh();},800);
 }
 const inputCls='w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-600/40 focus:border-navy-600';
 return <div className="min-h-screen flex items-center justify-center px-4 texture-dots"><form onSubmit={submit} className="bg-white rounded-2xl shadow-lift w-full max-w-md p-7 sm:p-9">
 <p className="text-saffron-dark font-bold tracking-[0.22em] text-xs uppercase">Secure Area</p>
 <h1 className="font-display font-extrabold text-3xl text-navy-900 mt-2">Set New Password</h1>
 <p className="text-slate-500 text-sm mt-2">Choose a new password for your admin account.</p>
 <div className="mt-6 space-y-4">
  <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">New Password</label>
  <input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} className={inputCls} placeholder="••••••••" autoComplete="new-password"/></div>
  <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Confirm Password</label>
  <input type="password" required minLength={8} value={confirm} onChange={e=>setConfirm(e.target.value)} className={inputCls} placeholder="••••••••" autoComplete="new-password"/></div>
 </div>
 {msg&&<p className="mt-4 text-sm font-semibold text-navy-700">{msg}</p>}
 <button disabled={!ready||loading} className="mt-6 w-full bg-navy-700 hover:bg-navy-800 text-white font-semibold py-3 rounded-lg shadow-soft disabled:opacity-60">{loading?'Updating…':'Update Password'}</button>
 <a href="/admin/forgot-password" className="block text-center text-sm font-semibold text-navy-700 mt-4 hover:underline">Request a new reset link</a>
 <a href="/admin/login" className="block text-center text-sm font-semibold text-navy-700 mt-2 hover:underline">← Back to login</a>
 </form></div>;
}
