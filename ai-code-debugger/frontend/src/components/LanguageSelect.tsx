import { MonitorCog } from 'lucide-react';

export interface LanguageOption {
  label: string;
  value: string;
  description: string;
  template: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    label: 'Python 3.11',
    value: 'python',
    description: 'Great for scripting, automation, and quick prototyping.',
    template: `def greet(name: str) -> str:
    return f"Hello, {name}!"


def main() -> None:
    for person in ["Cascade", "Engineer", "Explorer"]:
        print(greet(person))


if __name__ == "__main__":
    main()
`,
  },
  {
    label: 'Node.js 18',
    value: 'javascript',
    description: 'Use for backend services or rapid iteration with npm modules.',
    template: `const greet = (name) => {
  return name ? ` + '`Hello, ${name}!`' + ` : 'Hello, developer!';
};

const people = ['Cascade', 'Engineer', 'Explorer'];

for (const person of people) {
  console.log(greet(person));
}
`,
  },
];

interface LanguageSelectProps {
  value: string;
  onChange: (value: string, template?: string) => void;
}

export function LanguageSelect({ value, onChange }: LanguageSelectProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 shadow-2xl shadow-indigo-500/10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm uppercase tracking-wide text-slate-400">
            <MonitorCog className="h-4 w-4 text-indigo-400" />
            Runtime
          </div>
          <p className="mt-1 text-base font-semibold text-white">Target language</p>
          <p className="text-sm text-slate-400">
            Select the runtime you are iterating against. Code templates update automatically.
          </p>
        </div>
        <div className="min-w-[220px]">
          <label htmlFor="language" className="sr-only">
            Language
          </label>
          <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2">
            <select
              id="language"
              value={value}
              onChange={(event) => {
                const selected = LANGUAGE_OPTIONS.find((option) => option.value === event.target.value);
                onChange(event.target.value, selected?.template);
              }}
              className="w-full appearance-none bg-transparent text-sm font-medium text-slate-100 focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} className="bg-slate-900">
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {LANGUAGE_OPTIONS.find((option) => option.value === value)?.description}
          </p>
        </div>
      </div>
    </div>
  );
}
