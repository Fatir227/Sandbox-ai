import { Terminal, Bug, CheckCircle2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { ExecutionRecord } from '@/types';

interface OutputPanelProps {
  executions: ExecutionRecord[];
  className?: string;
}

const statusIcon = (success: boolean) =>
  success ? (
    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
  ) : (
    <Bug className="h-4 w-4 text-rose-400" />
  );

export function OutputPanel({ executions, className }: OutputPanelProps) {
  return (
    <div className={cn('flex h-full flex-col rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-xl', className)}>
      <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2 text-sm uppercase tracking-wide text-slate-400">
        <Terminal className="h-4 w-4 text-indigo-400" />
        Execution Console
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {executions.length === 0 && (
          <div className="rounded-xl border border-dashed border-white/10 bg-slate-900/50 p-6 text-center text-sm text-slate-400">
            Run your code to see compiler output, logs, and AI fixes.
          </div>
        )}

        {executions.map((entry, index) => (
          <div
            key={entry.id}
            className={cn(
              'rounded-xl border border-white/5 bg-slate-950/80 p-4 shadow-inner shadow-black/40',
              index === 0 && 'border-indigo-500/40 shadow-indigo-500/10'
            )}
          >
            <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-2">
                {statusIcon(entry.success)}
                {entry.success ? 'Success' : 'Error'}
              </span>
              <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
            </div>

            <pre className="max-h-48 overflow-auto rounded-lg bg-black/60 p-4 text-xs text-slate-200">
              {entry.output?.trim() || entry.error?.trim() || 'No output'}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
