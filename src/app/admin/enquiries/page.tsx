'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AdminMark, SpinnerMark, TickMark } from '@/components/admin/marks';
import { getBrowserClient } from '@/lib/supabase/browser';
import type { Enquiry } from '@/lib/types';

export default function AdminEnquiriesPage() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  // In-app delete confirmation (no native window.confirm): the enquiry
  // awaiting confirmation, and the one currently being deleted.
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const supabase = getBrowserClient();
    const { data, error } = await supabase
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setItems(data as Enquiry[]);
    if (error) setMsg(`Could not load enquiries: ${error.message}`);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleRead(item: Enquiry) {
    const supabase = getBrowserClient();
    const { error } = await supabase
      .from('enquiries')
      .update({ is_read: !item.is_read })
      .eq('id', item.id);
    if (error) setMsg(`Could not update: ${error.message}`);
    else load();
  }

  async function remove(item: Enquiry) {
    setDeletingId(item.id);
    setMsg('');
    const supabase = getBrowserClient();
    const { error } = await supabase
      .from('enquiries')
      .delete()
      .eq('id', item.id);
    setDeletingId(null);
    setConfirmId(null);
    if (error) {
      setMsg(`Could not delete: ${error.message}`);
      return;
    }
    setMsg('Enquiry deleted.');
    load();
  }

  return (
    <div>
      <h1 className="font-display font-bold text-[28px] text-navy-900">
        Enquiries Inbox
      </h1>
      <p className="text-slate-500 mt-1 mb-6">
        Messages submitted through the website contact form. Only visible to
        signed-in administrators.
      </p>

      {msg && <p className="font-semibold text-sm text-slate-600 mb-4">{msg}</p>}

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-500 bg-white/60">
          No enquiries yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className={`bg-white rounded-xl border p-5 ${
                item.is_read ? 'border-slate-200' : 'border-saffron shadow-card'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-lg text-slate-800">
                    {item.name}
                    {!item.is_read && (
                      <span className="ml-2 text-xs bg-saffron text-navy-950 px-2 py-0.5 rounded-full font-bold">
                        NEW
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-slate-600 flex items-center gap-1.5 flex-wrap break-all">
                    <AdminMark label="Enquiries" className="w-3.5 h-3.5 shrink-0" /> {item.email}
                    {item.phone && (
                      <span className="inline-flex items-center gap-1">
                        • <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a1.5 1.5 0 0 1-1.6 1.5C10 19.7 4.3 14 3.5 5.6A1.5 1.5 0 0 1 5 4Z" /></svg> {item.phone}
                      </span>
                    )}
                    <span>• {new Date(item.created_at).toLocaleString('en-IN')}</span>
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  {confirmId === item.id ? (
                    <>
                      <span className="text-sm font-semibold text-clay">
                        Delete this enquiry?
                      </span>
                      <Button
                        onClick={() => remove(item)}
                        disabled={deletingId === item.id}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-clay rounded-lg px-3 py-1.5 hover:bg-red-700 disabled:opacity-60"
                      >
                        {deletingId === item.id && (
                          <SpinnerMark className="w-3.5 h-3.5" />
                        )}
                        {deletingId === item.id ? 'Deleting…' : 'Delete'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmId(null)}
                        disabled={deletingId === item.id}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleRead(item)}
                        className="bg-white text-navy-800 border-slate-300 hover:bg-navy-50"
                      >
                        {!item.is_read && <TickMark />}
                        {item.is_read ? 'Mark Unread' : 'Mark Read'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setMsg('');
                          setConfirmId(item.id);
                        }}
                        className="bg-white text-clay border-red-200 hover:bg-red-50 hover:text-clay"
                      >
                        Delete
                      </Button>
                    </>
                  )}
                </div>
              </div>
              <p className="mt-3 text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                {item.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
