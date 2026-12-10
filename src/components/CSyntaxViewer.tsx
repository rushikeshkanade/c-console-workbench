import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { ConsoleSectionId } from '../engine/cConsoleSimulator';

interface CSyntaxViewerProps {
  sourceCode: string;
  activeSection: ConsoleSectionId;
  onDownload: () => void;
}

const C_KEYWORDS = new Set([
  'int',
  'double',
  'char',
  'void',
  'long',
  'const',
  'while',
  'do',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'if',
  'else',
]);

const C_BUILTINS = new Set([
  'printf',
  'fgets',
  'getchar',
  'strtol',
  'strtod',
  'strchr',
  'isspace',
  'isfinite',
  'pow',
  'floor',
  'exit',
  'stdin',
  'EOF',
  'NULL',
  'EXIT_FAILURE',
  'ERANGE',
  'errno',
]);

interface Token {
  type: 'comment' | 'preproc' | 'string' | 'keyword' | 'builtin' | 'number' | 'plain';
  value: string;
}

function tokenizeLine(line: string, inBlockComment: boolean): { tokens: Token[]; endsInBlockComment: boolean } {
  const tokens: Token[] = [];
  let i = 0;
  let block = inBlockComment;

  if (block) {
    const endIdx = line.indexOf('*/');
    if (endIdx === -1) {
      return { tokens: [{ type: 'comment', value: line }], endsInBlockComment: true };
    }
    tokens.push({ type: 'comment', value: line.slice(0, endIdx + 2) });
    i = endIdx + 2;
    block = false;
  }

  const trimmedStart = line.slice(i).trimStart();
  if (i === 0 && trimmedStart.startsWith('#')) {
    return { tokens: [{ type: 'preproc', value: line }], endsInBlockComment: false };
  }

  while (i < line.length) {
    if (line[i] === '/' && line[i + 1] === '*') {
      const closeIdx = line.indexOf('*/', i + 2);
      if (closeIdx === -1) {
        tokens.push({ type: 'comment', value: line.slice(i) });
        block = true;
        break;
      }
      tokens.push({ type: 'comment', value: line.slice(i, closeIdx + 2) });
      i = closeIdx + 2;
      continue;
    }

    if (line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ type: 'comment', value: line.slice(i) });
      break;
    }

    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j++;
        j++;
      }
      tokens.push({ type: 'string', value: line.slice(i, j + 1) });
      i = j + 1;
      continue;
    }

    if (/[a-zA-Z_]/.test(line[i])) {
      let j = i + 1;
      while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (C_KEYWORDS.has(word)) {
        tokens.push({ type: 'keyword', value: word });
      } else if (C_BUILTINS.has(word)) {
        tokens.push({ type: 'builtin', value: word });
      } else {
        tokens.push({ type: 'plain', value: word });
      }
      i = j;
      continue;
    }

    if (/\d/.test(line[i])) {
      let j = i + 1;
      while (j < line.length && /[\d.]/.test(line[j])) j++;
      tokens.push({ type: 'number', value: line.slice(i, j) });
      i = j;
      continue;
    }

    let j = i + 1;
    while (
      j < line.length &&
      !/[a-zA-Z0-9_"'/]/.test(line[j])
    ) {
      j++;
    }
    tokens.push({ type: 'plain', value: line.slice(i, j) });
    i = j;
  }

  return { tokens, endsInBlockComment: block };
}

function getSectionAnchor(section: ConsoleSectionId, lines: string[]): number {
  const markers: Record<ConsoleSectionId, string> = {
    main: 'int main(void)',
    readInt: 'int readValidatedInt(',
    readDouble: 'double readValidatedDouble(',
    calculator: 'void runCalculatorMenu(void)',
    converter: 'void runConverterMenu(void)',
  };
  const target = markers[section];
  const idx = lines.findIndex((l) => l.includes(target));
  return idx >= 0 ? idx + 1 : 1;
}

export const CSyntaxViewer: React.FC<CSyntaxViewerProps> = ({
  sourceCode,
  activeSection,
  onDownload,
}) => {
  const [copied, setCopied] = useState(false);
  const [selectedJump, setSelectedJump] = useState<ConsoleSectionId | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => sourceCode.split('\n'), [sourceCode]);

  const tokenizedLines = useMemo(() => {
    let inComment = false;
    return lines.map((line) => {
      const result = tokenizeLine(line, inComment);
      inComment = result.endsInBlockComment;
      return result.tokens;
    });
  }, [lines]);

  const effectiveSection = selectedJump ?? activeSection;
  const activeLine = useMemo(
    () => getSectionAnchor(effectiveSection, lines),
    [effectiveSection, lines]
  );

  useEffect(() => {
    setSelectedJump(null);
  }, [activeSection]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const row = container.querySelector<HTMLElement>(`[data-line="${activeLine}"]`);
    if (row) {
      container.scrollTo({
        top: Math.max(0, row.offsetTop - 48),
        behavior: 'smooth',
      });
    }
  }, [activeLine]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sourceCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked by browser policy
    }
  };

  const sectionButtons: Array<{ id: ConsoleSectionId; label: string }> = [
    { id: 'main', label: 'main()' },
    { id: 'readInt', label: 'readValidatedInt()' },
    { id: 'readDouble', label: 'readValidatedDouble()' },
    { id: 'calculator', label: 'runCalculatorMenu()' },
    { id: 'converter', label: 'runConverterMenu()' },
  ];

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">console_app.c</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ISO C11 · {lines.length} lines · Commented source code
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .c</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 px-4 py-2 border-b border-slate-200 bg-white overflow-x-auto">
        <span className="text-xs text-slate-500 mr-1 whitespace-nowrap shrink-0">Jump to:</span>
        {sectionButtons.map((btn) => {
          const isActive = effectiveSection === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setSelectedJump(btn.id)}
              className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      <div
        ref={scrollContainerRef}
        className="relative flex-1 overflow-auto bg-[#0F172A] text-slate-200 font-mono text-[12.5px] leading-[1.6] p-4 max-h-[560px]"
      >
        <table className="w-full border-collapse">
          <tbody>
            {tokenizedLines.map((tokens, idx) => {
              const lineNumber = idx + 1;
              const isAnchor = lineNumber === activeLine;
              return (
                <tr
                  key={lineNumber}
                  data-line={lineNumber}
                  className={isAnchor ? 'bg-blue-500/15' : 'hover:bg-slate-800/50'}
                >
                  <td className="select-none pr-4 text-right text-slate-500 w-10 align-top tabular-nums">
                    {lineNumber}
                  </td>
                  <td className="whitespace-pre">
                    {tokens.length === 0 ? ' ' : null}
                    {tokens.map((tok, tIdx) => {
                      let colorClass = 'text-slate-200';
                      if (tok.type === 'comment') colorClass = 'text-slate-400 italic';
                      else if (tok.type === 'preproc') colorClass = 'text-sky-300';
                      else if (tok.type === 'string') colorClass = 'text-emerald-300';
                      else if (tok.type === 'keyword') colorClass = 'text-amber-300 font-medium';
                      else if (tok.type === 'builtin') colorClass = 'text-cyan-300';
                      else if (tok.type === 'number') colorClass = 'text-rose-300';

                      return (
                        <span key={tIdx} className={colorClass}>
                          {tok.value}
                        </span>
                      );
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
