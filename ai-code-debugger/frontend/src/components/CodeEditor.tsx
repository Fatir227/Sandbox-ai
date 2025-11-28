import Editor from '@monaco-editor/react';
import { Loader2, Play } from 'lucide-react';

import { executeCode } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { ExecutionResponse } from '@/types';
import { Button } from './ui/button';

interface CodeEditorProps {
  language: string;
  code: string;
  onCodeChange: (value: string) => void;
  onExecutionResult: (result: ExecutionResponse) => void;
  isExecuting: boolean;
  setIsExecuting: (value: boolean) => void;
  errorDescription: string;
  onErrorDescriptionChange: (value: string) => void;
  className?: string;
}

export function CodeEditor({
  language,
  code,
  onCodeChange,
  onExecutionResult,
  isExecuting,
  setIsExecuting,
  errorDescription,
  onErrorDescriptionChange,
  className,
}: CodeEditorProps) {
  const handleRunCode = async () => {
    if (!code.trim()) return;
    
    setIsExecuting(true);
    try {
      const result = await executeCode(code, language, errorDescription);
      onExecutionResult(result);
    } catch (error) {
      console.error('Error executing code:', error);
      onExecutionResult({
        success: false,
        output: '',
        error: 'Failed to execute code. Please try again.'
      });
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className={cn('flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-xl', className)}>
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-gradient-to-r from-slate-900 via-slate-900/80 to-slate-900">
        <h3 className="font-medium">Code Editor</h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRunCode}
            disabled={isExecuting}
          >
            {isExecuting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Run Code
              </>
            )}
          </Button>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden">
        <Editor
          key={language}
          height="100%"
          defaultLanguage={language}
          language={language}
          theme="vs-dark"
          value={code}
          onChange={(value) => onCodeChange(value || '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: 'on',
            automaticLayout: true,
          }}
        />
      </div>
      
      <div className="p-4 border-t border-white/5 bg-slate-950/60">
        <label htmlFor="error-description" className="block text-sm font-medium mb-2">
          Error Description (Optional)
        </label>
        <textarea
          id="error-description"
          className="w-full rounded-lg border border-white/10 bg-slate-900/80 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="Describe any errors you're encountering or what you're trying to achieve..."
          value={errorDescription}
          onChange={(e) => onErrorDescriptionChange(e.target.value)}
        />
      </div>
    </div>
  );
}
