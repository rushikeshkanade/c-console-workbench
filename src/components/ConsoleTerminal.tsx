import React, { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, RotateCcw } from 'lucide-react';
import type { ConsoleEngineState } from '../engine/cConsoleSimulator';

interface ConsoleTerminalProps {
  state: ConsoleEngineState;
  onSubmitInput: (input: string) => void;
  onReset: () => void;
  onRunPreset: (inputs: string[]) => void;
}

export const ConsoleTerminal: React.FC<ConsoleTerminalProps> = ({
  state,
  onSubmitInput,
  onReset,
  onRunPreset,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const outputEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.lines]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submitted = inputValue;
    onSubmitInput(submitted);
    if (submitted.trim().length > 0) {
      setHistory((prev) => [submitted, ...prev.slice(0, 29)]);
    }
    setHistoryIndex(-1);
    setInputValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIdx);
      setInputValue(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInputValue('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInputValue(history[nextIdx]);
      }
    }
  };

  const quickInputs =
    state.step === 'MAIN_MENU'
      ? [
          { label: '1 · Calculator', value: '1' },
          { label: '2 · Unit Converter', value: '2' },
          { label: '3 · Exit', value: '3' },
        ]
      : state.step === 'CALC_MENU'
      ? [
          { label: '1 · Add', value: '1' },
          { label: '2 · Subtract', value: '2' },
          { label: '3 · Multiply', value: '3' },
          { label: '4 · Divide', value: '4' },
          { label: '5 · Power', value: '5' },
          { label: '6 · Back', value: '6' },
        ]
      : state.step === 'CONV_MENU'
      ? [
          { label: '1 · C to F', value: '1' },
          { label: '4 · km to mi', value: '4' },
          { label: '6 · kg to lb', value: '6' },
          { label: '8 · Back', value: '8' },
        ]
      : [];

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Console Execution</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Interactive standard input/output session · Type menu choices or test invalid inputs
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onRunPreset(['abc', '9', '1', '4', '10', '0'])}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Demo Validation Errors
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart Program</span>
          </button>
        </div>
      </div>

      <div
        onClick={() => inputRef.current?.focus()}
        className="flex-1 bg-[#0F172A] text-slate-100 font-mono text-[13px] leading-[1.6] p-5 overflow-y-auto min-h-[430px] max-h-[500px] cursor-text"
      >
        {state.lines.map((line) => {
          let lineClass = 'text-slate-200';
          if (line.kind === 'banner') lineClass = 'text-sky-300 font-semibold';
          else if (line.kind === 'error') lineClass = 'text-rose-300';
          else if (line.kind === 'result') lineClass = 'text-emerald-300 font-medium';
          else if (line.kind === 'prompt-echo') lineClass = 'text-amber-200';
          else if (line.kind === 'info') lineClass = 'text-slate-300';

          return (
            <div key={line.id} className={`whitespace-pre-wrap break-words ${lineClass}`}>
              {line.text.length > 0 ? line.text : '\u00A0'}
            </div>
          );
        })}

        {state.step !== 'EXITED' ? (
          <form onSubmit={handleFormSubmit} className="flex items-center mt-1 text-amber-200">
            <span className="whitespace-pre shrink-0">{state.currentPrompt}</span>
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label={state.currentPrompt}
              placeholder="type input and press Enter..."
              autoFocus
              className="flex-1 min-w-0 bg-transparent text-white placeholder:text-slate-500 focus:outline-none font-mono text-[13px]"
            />
            <button
              type="submit"
              aria-label="Submit console input"
              className="ml-2 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-sans font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Enter</span>
              <CornerDownLeft className="w-3 h-3" />
            </button>
          </form>
        ) : (
          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-400">Process exited with code 0.</span>
            <button
              type="button"
              onClick={onReset}
              className="px-3 py-1.5 text-xs font-sans font-medium text-slate-900 bg-white rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Run Again
            </button>
          </div>
        )}
        <div ref={outputEndRef} />
      </div>

      <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
        {quickInputs.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 mr-1 whitespace-nowrap shrink-0">
              Quick input:
            </span>
            {quickInputs.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onSubmitInput(item.value)}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 mr-1 whitespace-nowrap shrink-0">
              Try sample values:
            </span>
            {['25', '-300', '0', 'abc'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => onSubmitInput(sample)}
                className="px-2.5 py-1 text-xs font-mono text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
