import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Bot, Loader2, Send, Terminal, User } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { ChatMessage, ExecutionRecord } from '@/types';
import { Button } from './ui/button';

interface ChatPanelProps {
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  execution?: ExecutionRecord;
  className?: string;
}

const roleMeta = {
  assistant: {
    icon: <Bot className="h-4 w-4" />,
    label: 'Agent',
  },
  user: {
    icon: <User className="h-4 w-4" />,
    label: 'You',
  },
  system: {
    icon: <Terminal className="h-4 w-4" />,
    label: 'System',
  },
} as const;

export function ChatPanel({
  messages,
  input,
  onInputChange,
  onSend,
  isLoading,
  execution,
  className,
}: ChatPanelProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <div className={cn('flex h-full flex-col rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-xl', className)}>
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Local Agent</p>
          <p className="text-base font-semibold">Ollama Debug Partner</p>
        </div>
      </div>

      {execution && (
        <div className="border-b border-white/5 bg-slate-900/60 px-4 py-3 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-slate-300">
            <Terminal className="h-4 w-4 text-indigo-400" />
            Latest run • {execution.success ? 'Ready for validation' : 'Needs attention'}
          </div>
          <p className="mt-2 rounded-lg border border-white/10 bg-black/40 p-3 font-mono text-[11px] text-slate-300">
            {(execution.error || execution.output || '').slice(0, 280) || 'No logs captured.'}
            {execution.error && execution.error.length > 280 ? '…' : ''}
          </p>
        </div>
      )}

      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.map((message) => (
          <div key={message.id} className={cn('flex flex-col gap-2 rounded-2xl border border-white/5 bg-slate-900/60 p-3 text-sm', message.status === 'error' && 'border-rose-500/40')}
          >
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
              {roleMeta[message.role]?.icon}
              <span>{roleMeta[message.role]?.label ?? 'Agent'}</span>
              <span>•</span>
              <time>{new Date(message.createdAt).toLocaleTimeString()}</time>
            </div>
            <p className="text-slate-100 whitespace-pre-wrap leading-relaxed">{message.content}</p>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Agent is reviewing console output…
          </div>
        )}
      </div>

      <div className="border-t border-white/5 bg-slate-950/80 p-4">
        <div className="flex gap-3">
          <textarea
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe what to fix next or ask for suggestions. Shift+Enter for newline."
            className="min-h-[80px] flex-1 rounded-xl border border-white/10 bg-slate-900/60 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <Button onClick={onSend} disabled={!input.trim() || isLoading} className="self-end">
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Send
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
