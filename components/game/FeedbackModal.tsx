'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Bug,
  Car,
  CheckCircle2,
  ExternalLink,
  Gauge,
  Heart,
  Lightbulb,
  MessageSquarePlus,
  Send,
  Star,
  X,
} from 'lucide-react';
import { HudSnapshot } from '@/lib/game/types';

type FeedbackCategory = 'bug' | 'idea' | 'vehicles_map' | 'performance' | 'praise';

const CATEGORIES: {
  id: FeedbackCategory;
  label: string;
  Icon: typeof Bug;
}[] = [
  { id: 'bug', label: 'Bug Report', Icon: Bug },
  { id: 'idea', label: 'Feature Idea', Icon: Lightbulb },
  { id: 'vehicles_map', label: 'Vehicles & Map', Icon: Car },
  { id: 'performance', label: 'Controls & Lag', Icon: Gauge },
  { id: 'praise', label: 'Compliment', Icon: Heart },
];

const RATING_LABELS: Record<number, string> = {
  1: 'Needs Major Work',
  2: 'Okay, Needs Polish',
  3: 'Good Fun',
  4: 'Great Experience',
  5: 'Awesome City!',
};

interface FeedbackModalProps {
  hud: HudSnapshot;
  onClose: () => void;
}

export function FeedbackModal({ hud, onClose }: FeedbackModalProps) {
  const [category, setCategory] = useState<FeedbackCategory>('idea');
  const [rating, setRating] = useState<number>(5);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [includeContext, setIncludeContext] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  // Capture Escape so closing the feedback modal never toggles pause/title underneath
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const contextSummary = useMemo(() => {
    const parts = [
      hud.districtName,
      hud.inVehicle ? hud.vehicleName : 'On Foot',
      hud.missionsMode ? 'Missions Mode' : 'Free Roam',
    ];
    return parts.join(' · ');
  }, [hud.districtName, hud.inVehicle, hud.missionsMode, hud.vehicleName]);

  const githubIssueUrl = useMemo(() => {
    const catLabel = CATEGORIES.find((c) => c.id === category)?.label ?? 'Feedback';
    const title = encodeURIComponent(`[${catLabel}] Player Feedback (${rating}/5★)`);
    const bodyText = [
      message.trim() || '(Write your feedback here)',
      '',
      '---',
      `Name: ${name.trim() || 'Anonymous Citizen'}`,
      `Rating: ${rating}/5`,
      includeContext ? `Game Context: ${contextSummary}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://github.com/adityasing9/Suvan-City/issues/new?title=${title}&body=${encodeURIComponent(bodyText)}`;
  }, [category, contextSummary, includeContext, message, name, rating]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 3) {
      setErrorMsg('Please enter at least 3 characters so we know how to help.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const viewport =
        typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : undefined;
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          rating,
          name: name.trim(),
          message: trimmed,
          includeContext,
          context: includeContext
            ? {
                district: hud.districtName,
                vehicle: hud.inVehicle ? hud.vehicleName : 'On Foot',
                cameraMode: hud.cameraMode,
                missionsMode: hud.missionsMode,
                viewport,
              }
            : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not send feedback right now. Please try again.');
        return;
      }
      setSubmittedId(data.id ?? 'sent');
    } catch {
      setErrorMsg('Network error sending feedback. Check your connection and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForAnother = () => {
    setSubmittedId(null);
    setMessage('');
    setErrorMsg(null);
  };

  return (
    <motion.div
      key="feedback-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 select-text"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.16 }}
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-xl bg-[#15110e] border border-stone-700/90 p-5 sm:p-6 text-stone-100 shadow-2xl space-y-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-modal-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-stone-800 pb-3">
          <div>
            <h2
              id="feedback-modal-title"
              className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-wide text-amber-400 uppercase"
            >
              <MessageSquarePlus className="h-5 w-5 text-amber-400" />
              <span>Send Feedback</span>
            </h2>
            <p className="mt-0.5 text-xs text-stone-400">
              Help shape Suvan City — report bugs, suggest cars or cities, or rate the gameplay.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-100 cursor-pointer"
            aria-label="Close feedback dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submittedId ? (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-2xl font-bold tracking-wide text-emerald-300 uppercase">
                Feedback Received!
              </h3>
              <p className="text-sm text-stone-300 max-w-sm mx-auto">
                Thank you for helping make Suvan City better. Your note has been logged directly for the developer.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleResetForAnother}
                className="rounded border border-stone-700 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
              >
                Send Another
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded bg-amber-500 px-5 py-2 text-xs font-bold uppercase tracking-wider text-stone-950 hover:bg-amber-400 cursor-pointer"
              >
                Back to Suvan City
              </button>
            </div>
            <div className="pt-2">
              <a
                href={githubIssueUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-amber-300 transition-colors"
              >
                <span>Also open as public GitHub Issue</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Rating Stars */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold tracking-wider text-stone-400 uppercase">
                  Your Rating
                </span>
                <span className="font-medium text-amber-300">{RATING_LABELS[rating]}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="rounded p-1 hover:bg-stone-800/80 transition-transform active:scale-95 cursor-pointer"
                    aria-label={`Rate ${star} out of 5 stars`}
                  >
                    <Star
                      className={`h-6 w-6 transition-colors ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-stone-600 hover:text-stone-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Category Selector */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
                Topic
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map(({ id, label, Icon }) => {
                  const active = category === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCategory(id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500 border-amber-300 text-stone-950'
                          : 'bg-stone-900 border-stone-700/80 text-stone-300 hover:border-amber-500/60 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Name / Contact */}
            <div className="space-y-1">
              <label
                htmlFor="feedback-name"
                className="block text-xs font-semibold tracking-wider text-stone-400 uppercase"
              >
                Your Name or Social Handle <span className="text-stone-500 normal-case">(Optional)</span>
              </label>
              <input
                id="feedback-name"
                type="text"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aditya, @handle, or leave blank"
                className="w-full rounded-md border border-stone-700 bg-stone-950/90 px-3 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Feedback Textarea */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="feedback-message"
                  className="font-semibold tracking-wider text-stone-400 uppercase"
                >
                  Feedback Message
                </label>
                <span className="font-mono text-[11px] text-stone-500 tabular-nums">
                  {message.length}/1500
                </span>
              </div>
              <textarea
                id="feedback-message"
                rows={4}
                maxLength={1500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you loved, bugs you spotted, or vehicles/features to add next..."
                className="w-full resize-y rounded-md border border-stone-700 bg-stone-950/90 px-3 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-400 focus:outline-none"
                required
              />
            </div>

            {/* Game Context Opt-in */}
            <label className="flex items-start gap-2 rounded-md border border-stone-800 bg-stone-900/70 px-3 py-2 text-[11px] text-stone-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeContext}
                onChange={(e) => setIncludeContext(e.target.checked)}
                className="mt-0.5 accent-amber-500 cursor-pointer"
              />
              <span>
                Attach game snapshot (<span className="text-amber-300">{contextSummary}</span>) to help debug location or vehicle issues.
              </span>
            </label>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-md border border-rose-500/60 bg-rose-950/60 px-3 py-2 text-xs text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <a
                href={githubIssueUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-amber-300 transition-colors"
              >
                <span>Open on GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border border-stone-700 bg-stone-900 px-3.5 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-stone-950 hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submitting ? 'Sending...' : 'Send Feedback'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}
