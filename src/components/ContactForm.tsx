'use client';

import { Mark, SpinnerMark } from './marks';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { t, type Lang } from '@/lib/i18n';

export default function ContactForm({ lang = 'en' }: { lang?: Lang }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '', website: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [phoneError, setPhoneError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Honeypot: real visitors never see/fill this field; bots do.
    if (form.website) { setStatus('sent'); return; }
    // Indian mobile: exactly 10 digits, starting 6-9.
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      setPhoneError(true);
      return;
    }
    setPhoneError(false);
    setStatus('sending');
    try {
      const supabase = getBrowserClient();
      const { error } = await supabase.from('enquiries').insert({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      });
      if (error) throw error;
      setStatus('sent');
      setForm({ name: '', email: '', phone: '', message: '', website: '' });
    } catch {
      setStatus('error');
    }
  }


  if (status === 'sent') {
    return (
      <Card className="bg-navy-800 text-white p-7 ring-navy-700">
        <p className="font-display font-bold text-[22px]">{t(lang, 'thankYouTitle')}</p>
        <p className="text-white/80 mt-2 text-sm leading-relaxed">
          {t(lang, 'thankYouBody')}
        </p>
        <Button variant="saffron" onClick={() => setStatus('idle')} className="mt-5">
          {t(lang, 'sendAnother')}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-7">
    <form
      onSubmit={handleSubmit}
      className="relative space-y-4"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label>{t(lang, 'yourName')} *</Label>
          <Input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={t(lang, 'fullNamePlaceholder')} maxLength={100} autoComplete="name"
          />
        </div>
        <div>
          <Label>{t(lang, 'phone')} *</Label>
          <Input
            required
            type="tel"
            value={form.phone}
            onChange={(e) => {
              setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) });
              setPhoneError(false);
            }}
            onBlur={() => {
              if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) setPhoneError(true);
            }}
            placeholder={t(lang, 'mobilePlaceholder')}
            maxLength={10}
            minLength={10}
            pattern="[6-9][0-9]{9}"
            title={t(lang, 'phoneError')}
            autoComplete="tel"
            inputMode="numeric"
            aria-invalid={phoneError}
            className={phoneError ? 'border-clay focus-visible:ring-clay/40' : undefined}
          />
          {phoneError && (
            <p className="text-clay font-semibold text-sm mt-1.5 flex items-center gap-1.5">
              <Mark name="alert" className="w-4 h-4 shrink-0" /> {t(lang, 'phoneError')}
            </p>
          )}
        </div>
      </div>
      <div>
        <Label>{t(lang, 'email')} *</Label>
        <Input
          required
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="you@example.com" maxLength={150} autoComplete="email"
        />
      </div>
      <div>
        <Label>{t(lang, 'message')} *</Label>
        <Textarea
          required
          rows={5}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder={t(lang, 'messagePlaceholder')} maxLength={2000}
        />
      </div>
      <div aria-hidden className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })} />
        </label>
      </div>
      {status === 'error' && (
        <p className="text-clay font-semibold text-sm flex items-center gap-1.5">
          <Mark name="alert" className="w-4 h-4 shrink-0" /> {t(lang, 'formError')}
        </p>
      )}
      <Button type="submit" size="lg" disabled={status === 'sending'}>
        {status === 'sending' ? (
          <>
            <SpinnerMark />
            {t(lang, 'sending')}
          </>
        ) : (
          `${t(lang, 'sendEnquiryBtn')} →`
        )}
      </Button>
    </form>
    </Card>
  );
}
