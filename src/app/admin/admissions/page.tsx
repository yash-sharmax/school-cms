'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getBrowserClient } from '@/lib/supabase/browser';
import { refreshPublicSite } from '@/lib/revalidate-client';
import {
  ADMISSIONS_CONFIG_SLUG,
  DEFAULT_ADMISSIONS,
  parseAdmissionsConfig,
  type AdmissionsConfig,
} from '@/lib/admissions';

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
      {children}
      {hint && <p className="text-xs text-slate-400 mt-1.5">{hint}</p>}
    </div>
  );
}

export default function AdminAdmissionsPage() {
  const [config, setConfig] = useState<AdmissionsConfig>(DEFAULT_ADMISSIONS);
  const [extraBody, setExtraBody] = useState('');
  const [extraBodyHi, setExtraBodyHi] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      const supabase = getBrowserClient();
      const [configRow, pageRow] = await Promise.all([
        supabase
          .from('page_content')
          .select('body')
          .eq('slug', ADMISSIONS_CONFIG_SLUG)
          .maybeSingle(),
        supabase
          .from('page_content')
          .select('body, body_hi')
          .eq('slug', 'admissions')
          .maybeSingle(),
      ]);
      setConfig(parseAdmissionsConfig(configRow.data?.body));
      setExtraBody(pageRow.data?.body || '');
      setExtraBodyHi(pageRow.data?.body_hi || '');
      setLoading(false);
    })();
  }, []);

  function set<K extends keyof AdmissionsConfig>(key: K, value: AdmissionsConfig[K]) {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    const supabase = getBrowserClient();
    const { error } = await supabase.from('page_content').upsert({
      slug: ADMISSIONS_CONFIG_SLUG,
      title: 'Admissions Config',
      body: JSON.stringify(config),
    });
    let extraError = null;
    if (!error) {
      const res = await supabase
        .from('page_content')
        .update({ body: extraBody, body_hi: extraBodyHi })
        .eq('slug', 'admissions');
      extraError = res.error;
    }
    setSaving(false);
    const err = error || extraError;
    if (!err) refreshPublicSite();
    setMsg(
      err
        ? `Could not save: ${err.message}`
        : `Admissions saved — admissions are now ${config.open ? 'OPEN' : 'CLOSED'} on the website.`
    );
  }

  if (loading) return <p className="text-slate-400">Loading…</p>;

  return (
    <div>
      <h1 className="font-display font-bold text-[28px] text-navy-900">Admissions</h1>
      <p className="text-slate-500 mt-1 mb-6 max-w-2xl">
        Admission open/closed aur Admissions page ki saari jaankari yahi se
        manage hoti hai. Save karte hi website par turant update ho jayega.
      </p>

      <form onSubmit={save} className="space-y-5">
        {/* Open / closed toggle */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-lg text-navy-900">
                Admissions Status
              </h2>
              <p className="text-sm text-slate-500 mt-1 max-w-lg">
                ON karne par website ke upar “Admissions Open” button aur page
                par green status dikhega. OFF karne par “Admissions are
                currently closed” dikhega.
              </p>
            </div>
            <Button
              type="button"
              role="switch"
              aria-checked={config.open}
              onClick={() => set('open', !config.open)}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 font-bold transition-colors ${
                config.open
                  ? 'border-green-300 bg-green-50 text-green-800'
                  : 'border-slate-300 bg-slate-50 text-slate-600'
              }`}
            >
              <span
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  config.open ? 'bg-green-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                    config.open ? 'translate-x-[22px]' : 'translate-x-0.5'
                  }`}
                />
              </span>
              {config.open ? 'Admissions OPEN' : 'Admissions CLOSED'}
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 mt-5">
            <Field label="Session" hint="e.g. 2026–27">
              <Input value={config.session} onChange={(e) => set('session', e.target.value)} />
            </Field>
            <Field label="Heading">
              <Input value={config.heading} onChange={(e) => set('heading', e.target.value)} />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Description">
              <Textarea
                rows={3}
                value={config.description}
                onChange={(e) => set('description', e.target.value)}
              />
            </Field>
          </div>
        </div>

        {/* Steps + documents */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 sm:p-6">
          <h2 className="font-display font-bold text-lg text-navy-900">Page Sections</h2>
          <div className="grid lg:grid-cols-2 gap-4 mt-4">
            <Field label="How to Apply — Steps" hint="Har line me ek step likhein. Page par number ke saath dikhenge.">
              <Textarea
                rows={7}
                value={config.steps}
                onChange={(e) => set('steps', e.target.value)}
              />
            </Field>
            <Field label="Documents Required" hint="Har line me ek document likhein.">
              <Textarea
                rows={7}
                value={config.documents}
                onChange={(e) => set('documents', e.target.value)}
              />
            </Field>
            <Field label="Important Dates & Notes">
              <Textarea
                rows={4}
                value={config.dates_note}
                onChange={(e) => set('dates_note', e.target.value)}
              />
            </Field>
            <Field label="Contact Note" hint="Page ke side wale box me dikhega.">
              <Textarea
                rows={4}
                value={config.contact_note}
                onChange={(e) => set('contact_note', e.target.value)}
              />
            </Field>
          </div>
        </div>

        {/* Hindi versions */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 sm:p-6">
          <h2 className="font-display font-bold text-lg text-navy-900">Hindi Version (optional)</h2>
          <p className="text-sm text-slate-500 mt-1">
            Khaali chhodne par Hindi page par English text dikhega.
          </p>
          <div className="grid lg:grid-cols-2 gap-4 mt-4">
            <Field label="Heading (Hindi)">
              <Input value={config.heading_hi} onChange={(e) => set('heading_hi', e.target.value)} />
            </Field>
            <Field label="Description (Hindi)">
              <Textarea rows={3} value={config.description_hi} onChange={(e) => set('description_hi', e.target.value)} />
            </Field>
            <Field label="Steps (Hindi)" hint="Har line me ek step.">
              <Textarea rows={6} value={config.steps_hi} onChange={(e) => set('steps_hi', e.target.value)} />
            </Field>
            <Field label="Documents (Hindi)" hint="Har line me ek document.">
              <Textarea rows={6} value={config.documents_hi} onChange={(e) => set('documents_hi', e.target.value)} />
            </Field>
            <Field label="Dates & Notes (Hindi)">
              <Textarea rows={3} value={config.dates_note_hi} onChange={(e) => set('dates_note_hi', e.target.value)} />
            </Field>
            <Field label="Contact Note (Hindi)">
              <Textarea rows={3} value={config.contact_note_hi} onChange={(e) => set('contact_note_hi', e.target.value)} />
            </Field>
          </div>
        </div>

        {/* Extra free-form body */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-navy-900">Extra Information</h2>
              <p className="text-sm text-slate-500 mt-1">
                Upar ke sections ke neeche extra text (basic HTML allowed).
              </p>
            </div>
            <label className="flex items-center gap-2.5 font-semibold text-[15px] text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.show_extra}
                onChange={(e) => set('show_extra', e.target.checked)}
                className="w-5 h-5 accent-[#173F70]"
              />
              Page par dikhao
            </label>
          </div>
          <div className="grid lg:grid-cols-2 gap-4 mt-4">
            <Field label="Extra Text (English, HTML allowed)">
              <Textarea rows={8} value={extraBody} onChange={(e) => setExtraBody(e.target.value)} className="font-mono text-sm" />
            </Field>
            <Field label="Extra Text (Hindi, HTML allowed)">
              <Textarea rows={8} value={extraBodyHi} onChange={(e) => setExtraBodyHi(e.target.value)} className="font-mono text-sm" />
            </Field>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving} className="px-6 py-2.5">
            {saving ? 'Saving…' : 'Save Admissions'}
          </Button>
          {msg && <p className="font-semibold text-sm text-slate-600">{msg}</p>}
        </div>
      </form>
    </div>
  );
}
