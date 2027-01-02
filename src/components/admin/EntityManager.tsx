'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { translateToHindi } from '@/lib/translate-client';
import { refreshPublicSite } from '@/lib/revalidate-client';
import { adminCacheGet, adminCacheSet } from '@/lib/admin-cache';
import ImageUpload from './ImageUpload';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'number'
  | 'checkbox'
  | 'image'
  | 'url'
  | 'select';

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  rows?: number;
  options?: string[];
  /**
   * Name of the Hindi counterpart column (e.g. 'title_hi'). When set, the
   * form shows a Hindi input next to this field with an "Auto-translate"
   * button. The Hindi text is a draft — the admin can always edit it by
   * hand before saving.
   */
  hindiKey?: string;
  hindiLabel?: string;
}

interface Props {
  table: string;
  title: string;
  description?: string;
  fields: FieldConfig[];
  listLabel: (row: Record<string, unknown>) => string;
  listSub?: (row: Record<string, unknown>) => string;
  orderBy?: string;
  defaults?: Record<string, unknown>;
}

export const adminInputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[15px] text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-navy-600/40 focus:border-navy-600 transition';

function Spinner({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span aria-hidden className={`${className} inline-block shrink-0 rounded-full border-2 border-current border-t-transparent animate-spin`} />
  );
}

// Hand-drawn drag grip (six dots, like a playlist handle) — no icon library.
function DragGrip() {
  return (
    <span aria-hidden className="grid grid-cols-2 gap-[3px] p-1">
      {[0,1,2,3,4,5].map((i)=>(<span key={i} className="w-[3.5px] h-[3.5px] rounded-full bg-slate-400 group-hover:bg-navy-700 transition-colors" />))}
    </span>
  );
}

export default function EntityManager({
  table,
  title,
  description,
  fields,
  listLabel,
  listSub,
  orderBy = 'created_at',
  defaults = {},
}: Props) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [translating, setTranslating] = useState<string>('');
  // In-app delete confirmation (no native window.confirm — it is easily
  // dismissed/blocked and looks unprofessional): the row's id awaiting
  // confirmation, and the row currently being deleted.
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [drag, setDrag] = useState<{ id: string; offset: number } | null>(null);
  const dragRef = useRef<null | {
    id: string; startY: number; startRows: Record<string, unknown>[];
    heights: Map<string, number>; gap: number; moved: boolean;
  }>(null);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const reorderable = orderBy === 'sort_order';

  const load = useCallback(async () => {
    const cachedRows = adminCacheGet<Record<string, unknown>[]>(`entity:${table}`);
    if (cachedRows) { setRows(cachedRows); setLoading(false); } else setLoading(true);
    const supabase = getBrowserClient();
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order(orderBy, { ascending: orderBy === 'sort_order' })
      .order('created_at', { ascending: true });
    if (!error && data) { setRows(data as Record<string, unknown>[]); adminCacheSet(`entity:${table}`, data); }
    else if (error) setMsg(`Could not load: ${error.message}`);
    setLoading(false);
  }, [table, orderBy]);

  useEffect(() => {
    load();
  }, [load]);

  function startNew() {
    const init: Record<string, unknown> = { ...defaults };
    fields.forEach((f) => {
      if (init[f.key] === undefined) {
        init[f.key] = f.type === 'checkbox' ? false : f.type === 'number' ? 0 : '';
      }
      if (f.hindiKey && init[f.hindiKey] === undefined) init[f.hindiKey] = '';
    });
    if (reorderable) init.sort_order = rows.length + 1;
    setForm(init);
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startEdit(row: Record<string, unknown>) {
    setForm({ ...row });
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMsg('');
    const supabase = getBrowserClient();
    const payload: Record<string, unknown> = {};
    fields.forEach((f) => {
      let v = form[f.key];
      if (f.type === 'number') v = Number(v) || 0;
      payload[f.key] = v;
      if (f.hindiKey) payload[f.hindiKey] = form[f.hindiKey] ?? '';
    });

    if (reorderable) payload.sort_order = Number(form.sort_order) || rows.length + 1;
    const { error } = form.id
      ? await supabase.from(table).update(payload).eq('id', form.id as string)
      : await supabase.from(table).insert(payload);

    setSaving(false);
    if (error) {
      setMsg(`Could not save: ${error.message}`);
    } else {
      setMsg('Saved.');
      refreshPublicSite();
      setForm(null);
      load();
    }
  }


  async function persistOrder(next: Record<string, unknown>[], before: Record<string, unknown>[]) {
    const renumbered: Record<string, unknown>[] = next.map((r, i) => ({ ...r, sort_order: i + 1 }));
    setRows(renumbered);
    setSavingOrder(true);
    setMsg('');
    const supabase = getBrowserClient();
    const results = await Promise.all(
      renumbered
        .filter((r, i) => Number(before.find((o) => o.id === r.id)?.sort_order) !== i + 1)
        .map((r) => supabase.from(table).update({ sort_order: r.sort_order }).eq('id', r.id as string)),
    );
    setSavingOrder(false);
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      setMsg(`Could not change order: ${failed.error.message}`);
      load();
    } else {
      setMsg('Order updated.');
      refreshPublicSite();
    }
  }

  // Drag-to-reorder (playlist style): press the grip and pull the row.
  // Works with mouse and touch via Pointer Events; no library.
  function onGripDown(e: React.PointerEvent, row: Record<string, unknown>) {
    if (savingOrder || confirmId) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const heights = new Map<string, number>();
    rows.forEach((r) => {
      const el = itemRefs.current.get(String(r.id));
      heights.set(String(r.id), el ? el.offsetHeight : 56);
    });
    dragRef.current = { id: String(row.id), startY: e.clientY, startRows: rows, heights, gap: 10, moved: false };
    setDrag({ id: String(row.id), offset: 0 });
    setMsg('');
  }

  function onGripMove(e: React.PointerEvent) {
    const d = dragRef.current;
    if (!d) return;
    const delta = e.clientY - d.startY;
    if (Math.abs(delta) > 3) d.moved = true;
    const start = d.startRows;
    const from = start.findIndex((r) => String(r.id) === d.id);
    const topOf = (list: Record<string, unknown>[], idx: number) =>
      list.slice(0, idx).reduce((sum, r) => sum + (d.heights.get(String(r.id)) || 56) + d.gap, 0);
    const draggedTop = topOf(start, from) + delta;
    const draggedH = d.heights.get(d.id) || 56;
    const center = draggedTop + draggedH / 2;
    // Target slot = how many other rows' centres sit above the dragged centre.
    let target = 0;
    start.forEach((r, i) => {
      if (String(r.id) === d.id) return;
      const c = topOf(start, i) + (d.heights.get(String(r.id)) || 56) / 2;
      if (c < center) target += 1;
    });
    const preview = start.filter((r) => String(r.id) !== d.id);
    preview.splice(target, 0, start[from]);
    setRows(preview);
    setDrag({ id: d.id, offset: draggedTop - topOf(preview, target) });
  }

  function onGripUp(cancelled: boolean) {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!d) return;
    if (cancelled || !d.moved) { setRows(d.startRows); return; }
    const changed = rows.some((r, i) => String(r.id) !== String(d.startRows[i]?.id));
    if (changed) persistOrder(rows, d.startRows);
    else setRows(d.startRows);
  }

  function onGripKey(e: React.KeyboardEvent, index: number) {
    if (savingOrder) return;
    const dir = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (!dir) return;
    e.preventDefault();
    const target = index + dir;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    persistOrder(next, rows);
  }

  async function remove(row: Record<string, unknown>) {
    const id = row.id as string;
    setDeletingId(id);
    setMsg('');
    const supabase = getBrowserClient();
    const { error } = await supabase.from(table).delete().eq('id', id);
    setDeletingId(null);
    setConfirmId(null);
    if (error) {
      setMsg(`Could not delete: ${error.message}`);
      return;
    }
    setMsg('Deleted.');
    refreshPublicSite();
    load();
  }

  async function autoTranslate(f: FieldConfig) {
    if (!form || !f.hindiKey) return;
    const source = String(form[f.key] || '').trim();
    if (!source) {
      setMsg('Fill in the English text first, then use Auto-translate.');
      return;
    }
    setTranslating(f.hindiKey);
    try {
      const hindi = await translateToHindi(source);
      setForm({ ...form, [f.hindiKey]: hindi });
      setMsg('Hindi draft added — please check and edit it if needed, then Save.');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Auto-translate failed.');
    } finally {
      setTranslating('');
    }
  }

  function renderHindiPair(f: FieldConfig) {
    if (!form || !f.hindiKey) return null;
    const hiKey = f.hindiKey;
    const busy = translating === hiKey;
    return (
      <div className="rounded-lg bg-navy-50/70 border border-navy-100 px-3.5 py-3 mt-1">
        <div className="flex items-center justify-between gap-3 mb-1.5">
          <Label className="mb-0">
            {f.hindiLabel || `${f.label} (Hindi)`}
          </Label>
          <Button type="button" size="sm" disabled={busy} onClick={() => autoTranslate(f)} className="shrink-0 text-xs">
            {busy ? 'Translating…' : 'Auto-translate from English'}
          </Button>
        </div>
        {f.type === 'textarea' ? (
          <Textarea
            rows={Math.max(2, (f.rows || 4) - 1)}
            value={String(form[hiKey] || '')}
            placeholder="Hindi text (optional — English is shown if left blank)"
            onChange={(e) => setForm({ ...form, [hiKey]: e.target.value })}
          />
        ) : (
          <Input
            value={String(form[hiKey] || '')}
            placeholder="Hindi text (optional — English is shown if left blank)"
            onChange={(e) => setForm({ ...form, [hiKey]: e.target.value })}
          />
        )}
      </div>
    );
  }

  function renderField(f: FieldConfig) {
    if (!form) return null;
    const value = form[f.key];
    if (f.type === 'checkbox') {
      return (
        <div key={f.key}>
          <label className="flex items-center gap-2.5 font-semibold text-[15px] py-2 text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })}
              className="w-5 h-5 accent-[#173F70]"
            />
            {f.label}
          </label>
          {renderHindiPair(f)}
        </div>
      );
    }
    if (f.type === 'image') {
      return (
        <div key={f.key}>
          <ImageUpload
            label={f.label}
            value={String(value || '')}
            onChange={(url) => setForm({ ...form, [f.key]: url })}
          />
          {renderHindiPair(f)}
        </div>
      );
    }
    if (f.type === 'select') {
      return (
        <div key={f.key}>
          <Label>{f.label}</Label>
          <select
            className={adminInputCls}
            value={String(value || '')}
            onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
          >
            {(f.options || []).map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          {renderHindiPair(f)}
        </div>
      );
    }
    if (f.type === 'textarea') {
      return (
        <div key={f.key}>
          <Label>{f.label}</Label>
          <Textarea
            rows={f.rows || 4}
            value={String(value || '')}
            placeholder={f.placeholder}
            onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
          />
          {renderHindiPair(f)}
        </div>
      );
    }
    return (
      <div key={f.key}>
        <Label>{f.label}</Label>
        <Input
          type={f.type === 'date' ? 'date' : f.type === 'number' ? 'number' : 'text'}
          value={f.type === 'date' ? String(value ?? '').slice(0, 10) : String(value ?? '')}
          placeholder={f.placeholder}
          onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
        />
        {renderHindiPair(f)}
      </div>
    );
  }

  const hasHindi = fields.some((f) => f.hindiKey);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display font-bold text-[28px] text-navy-900">{title}</h1>
          {description && <p className="text-slate-500 mt-1">{description}</p>}
        </div>
        <Button type="button" variant="saffron" onClick={startNew}>
          + Add New
        </Button>
      </div>

      {reorderable && rows.length > 1 && (
        <p className="text-sm text-slate-500 mb-4">
          Sequence badalne ke liye naam ke saamne wale <strong>dots wale handle</strong> ko
          pakad kar upar-neeche drag karein (playlist ki tarah) — chhodte hi naya
          order save ho jata hai aur website par wahi dikhta hai.
        </p>
      )}

      {form && (
        <Card className="p-5 sm:p-6 mb-8">
        <form onSubmit={save} className="space-y-4">
          <h2 className="font-display font-bold text-lg text-navy-900">
            {form.id ? 'Edit' : 'New'} — {title}
          </h2>
          {hasHindi && (
            <p className="text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
              This form has Hindi versions of the text fields. Use{' '}
              <strong>Auto-translate</strong> to generate a Hindi draft from the
              English text, then edit it by hand if needed — your edited Hindi
              is what visitors see when they switch the website to Hindi.
              Leaving a Hindi field blank shows the English text instead.
            </p>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            {fields
              .filter((f) => f.type !== 'textarea' && f.type !== 'image')
              .map(renderField)}
          </div>
          {fields.filter((f) => f.type === 'textarea' || f.type === 'image').map(renderField)}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-700 hover:bg-navy-800 text-white font-semibold px-6 py-2.5 disabled:opacity-60 transition-colors"
            >
              {saving && <Spinner />}
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setForm(null)}
              className="rounded-lg font-semibold px-4 py-2.5 border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
{msg && (
              <p className={`rounded-lg px-3 py-2 text-sm font-semibold ${msg.startsWith('Could not') || msg.startsWith('Fill') ? 'bg-red-50 text-red-700 ring-1 ring-red-200' : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'}`}>
                {msg}
              </p>
            )}
          </div>
        </form>
        </Card>
      )}
{!form && msg && (
        <p className={`mb-4 rounded-lg px-4 py-3 font-semibold ${msg.startsWith('Could not') ? 'bg-red-50 text-red-700 ring-1 ring-red-200' : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'}`}>
          {msg}
        </p>
      )}

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-500 bg-white/60">
          Nothing here yet. Use <strong>+ Add New</strong> to create the
          first item — it will appear on the website right away.
        </div>
      ) : (
        <>
        <p className="text-sm font-semibold text-slate-500 mb-3">
          {rows.length} {rows.length === 1 ? 'item' : 'items'} — website par yahi
          dikhte hain. Badalne ke liye <strong>Edit</strong>, hatane ke liye{' '}
          <strong>Delete</strong> dabayein.
        </p>
        <ul className="space-y-2.5">
          {rows.map((row, index) => (
            <li
              key={String(row.id)}
              ref={(el) => {
                if (el) itemRefs.current.set(String(row.id), el);
                else itemRefs.current.delete(String(row.id));
              }}
              style={
                drag?.id === String(row.id)
                  ? { transform: `translateY(${drag.offset}px) scale(1.015)` }
                  : undefined
              }
              className={`bg-white rounded-xl border px-3 sm:px-5 py-3.5 flex flex-wrap items-center gap-2 sm:gap-3 transition-shadow ${
                drag?.id === String(row.id)
                  ? 'relative z-10 border-navy-300 shadow-[0_14px_30px_-10px_rgba(10,35,70,0.35)]'
                  : 'border-slate-200 hover:border-navy-200 hover:shadow-soft'
              }`}
            >
              {reorderable && (
                <span className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Drag to reorder ${listLabel(row)}`}
                    title="Pakad kar drag karein"
                    disabled={savingOrder}
                    onPointerDown={(e) => onGripDown(e, row)}
                    onPointerMove={onGripMove}
                    onPointerUp={() => onGripUp(false)}
                    onPointerCancel={() => onGripUp(true)}
                    onKeyDown={(e) => onGripKey(e, index)}
                    className={`group w-8 h-10 -ml-1 rounded-lg flex items-center justify-center touch-none select-none focus:outline-none focus:ring-2 focus:ring-navy-600/40 disabled:opacity-40 ${
                      drag?.id === String(row.id) ? 'cursor-grabbing bg-navy-50' : 'cursor-grab hover:bg-slate-50'
                    }`}
                  >
                    <DragGrip />
                  </button>
                  <span className="w-6 h-6 rounded-full bg-navy-50 text-navy-800 text-[13px] font-bold hidden sm:flex items-center justify-center">
                    {index + 1}
                  </span>
                </span>
              )}
              <div className="min-w-[140px] flex-1">
                <p className="font-semibold text-slate-800 truncate">{listLabel(row)}</p>
                {listSub && (
                  <p className="text-sm text-slate-500 truncate">{listSub(row)}</p>
                )}
              </div>
              {'is_active' in row && (
                <Badge variant={row.is_active ? 'live' : 'hidden'}>
                  {row.is_active ? 'LIVE' : 'HIDDEN'}
                </Badge>
              )}
              {confirmId === String(row.id) ? (
                <span className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-semibold text-clay hidden sm:inline">
                    Delete this item?
                  </span>
                  <Button type="button" variant="danger" size="sm" onClick={() => remove(row)}
                    disabled={deletingId === String(row.id)}>
                    {deletingId === String(row.id) && (
                      <Spinner className="w-3.5 h-3.5" />
                    )}
                    {deletingId === String(row.id) ? 'Deleting…' : 'Delete'}
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => setConfirmId(null)}
                    disabled={deletingId === String(row.id)}>
                    Cancel
                  </Button>
                </span>
              ) : (
                <>
                  <Button type="button" variant="outline" size="sm" onClick={() => startEdit(row)} className="font-semibold text-navy-800">
                    Edit
                  </Button>
                  <Button type="button" variant="outline" size="sm" className="font-semibold text-clay hover:bg-red-50 hover:text-clay"
                    onClick={() => {
                      setMsg('');
                      setConfirmId(String(row.id));
                    }}>
                    Delete
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>
        </>
      )}
    </div>
  );
}
