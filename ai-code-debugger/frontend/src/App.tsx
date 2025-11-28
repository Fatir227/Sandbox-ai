import { useMemo, useState } from 'react';

import { AiSuggestionPanel } from '@/components/AiSuggestionPanel';
import { ChatPanel } from '@/components/ChatPanel';
import { CodeEditor } from '@/components/CodeEditor';
import { LanguageSelect, LANGUAGE_OPTIONS } from '@/components/LanguageSelect';
import { OutputPanel } from '@/components/OutputPanel';
import { chatWithAI } from '@/lib/api';
import { generateId, parseAiSuggestion } from '@/lib/utils';
import type {
  ChatContextPayload,
  ChatMessage,
  ExecutionRecord,
  ExecutionResponse,
} from '@/types';

const DEFAULT_LANGUAGE = LANGUAGE_OPTIONS[0]?.value ?? 'python';

function App() {
  const defaultTemplate = useMemo(() => {
    return LANGUAGE_OPTIONS.find((option) => option.value === DEFAULT_LANGUAGE)?.template ?? '';
  }, []);

  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [code, setCode] = useState(defaultTemplate);
  const [errorDescription, setErrorDescription] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executions, setExecutions] = useState<ExecutionRecord[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: generateId(),
      role: 'assistant',
      content:
        "Hi! I'm your local debugging agent. Share context or hit Run to start iterating together.",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{ code: string; summary?: string } | null>(null);

  const latestExecution = executions[0];

  const handleLanguageChange = (value: string, template?: string) => {
    setLanguage(value);
    if (template) {
      setCode(template);
    }
  };

  const handleExecutionResult = (result: ExecutionResponse) => {
    const record: ExecutionRecord = {
      ...result,
      id: generateId(),
      timestamp: new Date().toISOString(),
    };
    setExecutions((prev) => [record, ...prev]);
  };

  const handleSendMessage = async () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setChatInput('');
    setIsChatting(true);

    try {
      const context: ChatContextPayload = {
        language,
        code,
        errorDescription,
        latestResult: latestExecution,
      };

      const response = await chatWithAI(trimmed, context);

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: response.response,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      const suggestion = parseAiSuggestion(response.response);
      if (suggestion) {
        setAiSuggestion(suggestion);
      }
    } catch (error) {
      console.error('Failed to reach AI agent:', error);
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: 'I could not reach the AI agent. Ensure the backend and Ollama are running.',
        createdAt: new Date().toISOString(),
        status: 'error',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsChatting(false);
    }
  };

  const handleApplySuggestion = () => {
    if (!aiSuggestion) return;
    setCode(aiSuggestion.code);
    setAiSuggestion(null);
  };

  return (
    <div className="min-h-screen bg-[#05060a] text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-6 py-8">
        <header className="space-y-2">
          <div className="text-xs uppercase tracking-[0.3em] text-slate-500">Cascade Labs</div>
          <h1 className="text-3xl font-semibold">Local AI Iteration Lab</h1>
          <p className="text-sm text-slate-400">
            Prototype, execute, and let the on-device agent triage errors until the code stabilizes.
          </p>
        </header>

        <LanguageSelect value={language} onChange={handleLanguageChange} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="flex flex-col gap-6">
            <CodeEditor
              language={language}
              code={code}
              onCodeChange={setCode}
              onExecutionResult={handleExecutionResult}
              isExecuting={isExecuting}
              setIsExecuting={setIsExecuting}
              errorDescription={errorDescription}
              onErrorDescriptionChange={setErrorDescription}
              className="min-h-[520px]"
            />

            <OutputPanel executions={executions} className="min-h-[260px]" />

            {aiSuggestion && (
              <AiSuggestionPanel
                code={aiSuggestion.code}
                summary={aiSuggestion.summary}
                onApply={handleApplySuggestion}
              />
            )}
          </div>

          <ChatPanel
            messages={messages}
            input={chatInput}
            onInputChange={setChatInput}
            onSend={handleSendMessage}
            isLoading={isChatting}
            execution={latestExecution}
            className="min-h-[520px]"
          />
        </div>
      </div>
    </div>
  );
}

export default App;
