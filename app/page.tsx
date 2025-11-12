"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Category =
  | 'Health'
  | 'Career'
  | 'Relationships'
  | 'Money'
  | 'Learning'
  | 'Travel'
  | 'Fitness'
  | 'Creativity';

const ALL_CATEGORIES: Category[] = [
  'Health',
  'Career',
  'Relationships',
  'Money',
  'Learning',
  'Travel',
  'Fitness',
  'Creativity',
];

function encodeState(input: string, categories: Category[], urgency: number) {
  const params = new URLSearchParams();
  if (input.trim()) params.set('q', input.trim());
  if (categories.length) params.set('tags', categories.join(','));
  if (urgency !== 5) params.set('u', String(urgency));
  return params.toString();
}

function decodeState(search: string) {
  const params = new URLSearchParams(search);
  const q = params.get('q') ?? '';
  const tagsParam = params.get('tags');
  const tags = (tagsParam ? tagsParam.split(',') : []) as Category[];
  const u = Number(params.get('u') ?? '5');
  return { q, tags, u: Number.isFinite(u) ? Math.min(10, Math.max(1, u)) : 5 };
}

export default function Page() {
  const [input, setInput] = useState('');
  const [selected, setSelected] = useState<Category[]>([]);
  const [urgency, setUrgency] = useState<number>(5);
  const [shareUrl, setShareUrl] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const shareRef = useRef<HTMLInputElement>(null);

  // Initialize from URL
  useEffect(() => {
    const { q, tags, u } = decodeState(window.location.search);
    setInput(q);
    setSelected(tags.filter((t) => ALL_CATEGORIES.includes(t)) as Category[]);
    setUrgency(u);
  }, []);

  // Compute shareable link
  const computedShare = useMemo(() => {
    const qs = encodeState(input, selected, urgency);
    const base = typeof window !== 'undefined' ? window.location.origin : '';
    return base + (qs ? `/?${qs}` : '/');
  }, [input, selected, urgency]);

  useEffect(() => {
    setShareUrl(computedShare);
    // Reflect in the address bar without reload
    const qs = computedShare.split('?')[1] ?? '';
    const newUrl = qs ? `/?${qs}` : '/';
    window.history.replaceState(null, '', newUrl);
  }, [computedShare]);

  const toggleCategory = useCallback((c: Category) => {
    setSelected((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  }, []);

  const copyShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      shareRef.current?.select();
    } catch {
      // ignore
    }
  }, [shareUrl]);

  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    setSubmitted(false);
    try {
      await fetch('/api/echo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, selected, urgency }),
      });
      setSubmitted(true);
    } catch (e) {
      setSubmitted(false);
    } finally {
      setSubmitting(false);
    }
  }, [input, selected, urgency]);

  return (
    <main className="container py-12">
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          What do you want?
        </h1>
        <a
          className="button-secondary"
          href="https://www.designarena.ai/surveys/what-do-you-want"
          target="_blank"
          rel="noreferrer"
        >
          View original
        </a>
      </div>

      <section className="card mb-6">
        <label htmlFor="want" className="block text-sm font-medium text-slate-600 mb-2">
          Describe what you want right now
        </label>
        <textarea
          id="want"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="E.g., I want to switch careers into product design and build a portfolio..."
          rows={5}
          className="w-full resize-y rounded-xl border border-slate-200 bg-white/70 p-4 text-base shadow-inner outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        />

        <div className="mt-5">
          <p className="text-sm font-medium text-slate-600 mb-2">Categories (optional)</p>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((c) => {
              const active = selected.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCategory(c)}
                  className={`tag ${active ? 'tag-active' : ''}`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-slate-600 mb-2">
            Urgency: <span className="font-semibold">{urgency}</span>/10
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={urgency}
            onChange={(e) => setUrgency(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </div>

        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
          <button
            type="button"
            className="button"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting?' : 'Save (demo)'}
          </button>

          {submitted && (
            <span className="text-sm text-green-700">Saved (echo) ?</span>
          )}
        </div>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold mb-3">Share or revisit later</h2>
        <p className="text-sm text-slate-600 mb-3">
          This link encodes your answers in the URL. No server storage required.
        </p>
        <div className="flex flex-col gap-2 md:flex-row">
          <input
            ref={shareRef}
            value={shareUrl}
            readOnly
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          />
          <button type="button" className="button" onClick={copyShare}>
            Copy link
          </button>
        </div>
      </section>

      <footer className="mt-10 text-xs text-slate-500">
        Built for Vercel deployment. No data is permanently stored.
      </footer>
    </main>
  );
}
