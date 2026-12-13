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
      title: 'Suvan City — Own the Streets. Rule the Skies.',
      text: [
        '🌆 SUVAN CITY — Own the Streets. Rule the Skies.',
        '',
        'Step into a living 3D open-world action sandbox in your browser:',
        '🏎️ Exotic supercars & muscle across 4 interconnected cities',
        '✈️ Supersonic VTOL fighter jets, choppers & armored rigs',
        '🏔️ Alpine highways, desert dunes & high-stakes missions',
        '',
        '⚡ Instant play · Zero downloads',
        '👇 Drop in now:',
      ].join('\n'),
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
