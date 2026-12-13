'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

interface ShareButtonProps {
  className?: string;
  label?: string;
}

export function ShareButton({ className = '', label = 'Share' }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.origin : 'https://suvancity.vercel.app';
    const shareData = {
      title: 'Suvan City — 3D Open-World Action Sandbox',
      text: 'Own the streets or rule the skies. Suvan City brings four interconnected 3D cities, exotic supercars, supersonic fighter jets, alpine highways, and high-stakes missions straight to your browser — instant play, zero downloads.',
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or Web Share unsupported in current context -> fall back to clipboard copy
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${shareData.text}\n${shareUrl}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } catch {
        // Ignore clipboard errors
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`inline-flex items-center gap-1.5 rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
        copied
          ? 'bg-emerald-500 border-emerald-300 text-stone-950 font-semibold'
          : 'bg-[#14100d]/88 border-amber-500/60 text-amber-300 hover:bg-[#1f1914]'
      } ${className}`}
      title="Share Suvan City link with friends"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
      <span>{copied ? 'Link Copied!' : label}</span>
    </button>
  );
}
