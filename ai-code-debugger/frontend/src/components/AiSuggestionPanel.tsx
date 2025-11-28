import { Clipboard, ClipboardCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';
import { Button } from './ui/button';

interface AiSuggestionPanelProps {
  code: string;
  summary?: string;
  onApply: () => void;
  className?: string;
}

export function AiSuggestionPanel({ code, summary, onApply, className }: AiSuggestionPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-sm text-slate-100 shadow-emerald-500/10 backdrop-blur-xl', className)}>
      <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-emerald-300">
        <Sparkles className="h-4 w-4" />
        AI Fix Proposal
      </div>

      <div className="space-y-3">
        {summary && (
          <p className="leading-relaxed text-slate-200">
            {summary}
          </p>
        )}

        <div className="rounded-xl border border-white/10 bg-black/50">
          <div className="flex items-center justify-between border-b border-white/5 px-3 py-2 text-xs text-slate-400">
            <span>Corrected snippet</span>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1 text-emerald-300 hover:text-emerald-200"
            >
              {copied ? (
                <>
                  <ClipboardCheck className="h-4 w-4" /> Copied
                </>
              ) : (
                <>
                  <Clipboard className="h-4 w-4" /> Copy
                </>
              )}
            </button>
          </div>
          <pre className="max-h-[280px] overflow-auto bg-black/60 p-4 text-xs font-mono text-emerald-100">{code}</pre>
        </div>

        <div className="flex gap-3">
          <Button className="flex-1" variant="secondary" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy to clipboard'}
          </Button>
          <Button className="flex-1" onClick={onApply}>
            Apply to editor
          </Button>
        </div>
      </div>
    </div>
  );
}
