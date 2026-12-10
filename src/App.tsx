import { useState } from 'react';
import { Download } from 'lucide-react';
import cSourceCode from './c/console_app.c?raw';
import { ConsoleTerminal } from './components/ConsoleTerminal';
import { CSyntaxViewer } from './components/CSyntaxViewer';
import { LogicBreakdown } from './components/LogicBreakdown';
import {
  createInitialConsoleState,
  stepConsoleEngine,
  type ConsoleEngineState,
} from './engine/cConsoleSimulator';

export default function App() {
  const [consoleState, setConsoleState] = useState<ConsoleEngineState>(() =>
    createInitialConsoleState()
  );

  const handleSubmitInput = (rawInput: string) => {
    setConsoleState((prev) => stepConsoleEngine(prev, rawInput));
  };

  const handleReset = () => {
    setConsoleState(createInitialConsoleState());
  };

  const handleRunPreset = (inputs: string[]) => {
    let next = createInitialConsoleState();
    for (const entry of inputs) {
      next = stepConsoleEngine(next, entry);
    }
    setConsoleState(next);
  };

  const handleDownloadSource = () => {
    const blob = new Blob([cSourceCode], { type: 'text/x-csrc;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'console_app.c';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            C Console Workbench
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#console"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Console
            </a>
            <a
              href="#source-code"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Source Code
            </a>
            <a
              href="#validation-logic"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Validation Logic
            </a>
            <a
              href="#compile-guide"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Compile Guide
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadSource}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .c Source</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-8 space-y-10">
        <section className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>ISO C11</span>
            <span aria-hidden="true">·</span>
            <span>Menu-Driven Navigation</span>
            <span aria-hidden="true">·</span>
            <span>Validated stdin Parsing</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2 text-balance">
            Console Calculator &amp; Unit Converter
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            Test the menu-driven C console application directly in the interactive terminal below,
            inspect the commented source code side by side, or download{' '}
            <code className="font-mono text-slate-800">console_app.c</code> to compile locally with GCC.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div id="console" className="lg:col-span-6 flex flex-col">
            <ConsoleTerminal
              state={consoleState}
              onSubmitInput={handleSubmitInput}
              onReset={handleReset}
              onRunPreset={handleRunPreset}
            />
          </div>

          <div id="source-code" className="lg:col-span-6 flex flex-col">
            <CSyntaxViewer
              sourceCode={cSourceCode}
              activeSection={consoleState.activeSection}
              onDownload={handleDownloadSource}
            />
          </div>
        </section>

        <LogicBreakdown />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>C Console Workbench · Standard C11 Calculator &amp; Unit Converter</span>
          <span>Tested with gcc -std=c11 -Wall -Wextra -Werror</span>
        </div>
      </footer>
    </div>
  );
}
