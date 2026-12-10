export type ConsoleSectionId =
  | 'main'
  | 'readInt'
  | 'readDouble'
  | 'calculator'
  | 'converter';

export type ConsoleStepState =
  | 'MAIN_MENU'
  | 'CALC_MENU'
  | 'CALC_NUM_A'
  | 'CALC_NUM_B'
  | 'CONV_MENU'
  | 'CONV_VALUE'
  | 'EXITED';

export type LineKind = 'banner' | 'menu' | 'prompt-echo' | 'result' | 'error' | 'info';

export interface TerminalLine {
  id: number;
  kind: LineKind;
  text: string;
}

export interface ConsoleEngineState {
  step: ConsoleStepState;
  activeSection: ConsoleSectionId;
  pendingOp: number;
  operandA: number;
  lines: TerminalLine[];
  currentPrompt: string;
  nextLineId: number;
}

const BANNER_LINES = [
  '==================================================',
  '   CONSOLE CALCULATOR & UNIT CONVERTER (C11)      ',
  '==================================================',
];

const MAIN_MENU_LINES = [
  '',
  '--- MAIN MENU ------------------------------------',
  '  1. Arithmetic Calculator',
  '  2. Unit Converter',
  '  3. Exit',
  '--------------------------------------------------',
];

const CALC_MENU_LINES = [
  '',
  '--- ARITHMETIC CALCULATOR ------------------------',
  '  1. Addition       (a + b)',
  '  2. Subtraction    (a - b)',
  '  3. Multiplication (a * b)',
  '  4. Division       (a / b)',
  '  5. Power          (a ^ b)',
  '  6. Back to Main Menu',
  '--------------------------------------------------',
];

const CONV_MENU_LINES = [
  '',
  '--- UNIT CONVERTER -------------------------------',
  '  1. Celsius to Fahrenheit',
  '  2. Fahrenheit to Celsius',
  '  3. Celsius to Kelvin',
  '  4. Kilometers to Miles',
  '  5. Miles to Kilometers',
  '  6. Kilograms to Pounds',
  '  7. Pounds to Kilograms',
  '  8. Back to Main Menu',
  '--------------------------------------------------',
];

function appendLines(
  existing: TerminalLine[],
  startId: number,
  entries: Array<{ kind: LineKind; text: string }>
): { lines: TerminalLine[]; nextId: number } {
  let id = startId;
  const added = entries.map((entry) => ({
    id: id++,
    kind: entry.kind,
    text: entry.text,
  }));
  return {
    lines: [...existing, ...added],
    nextId: id,
  };
}

export function createInitialConsoleState(): ConsoleEngineState {
  const initialEntries: Array<{ kind: LineKind; text: string }> = [
    ...BANNER_LINES.map((text) => ({ kind: 'banner' as const, text })),
    ...MAIN_MENU_LINES.map((text) => ({ kind: 'menu' as const, text })),
  ];

  const { lines, nextId } = appendLines([], 1, initialEntries);

  return {
    step: 'MAIN_MENU',
    activeSection: 'main',
    pendingOp: 0,
    operandA: 0,
    lines,
    currentPrompt: 'Select an option (1-3): ',
    nextLineId: nextId,
  };
}

/**
 * Mirrors C's readValidatedInt(prompt, minVal, maxVal) using fgets + strtol rules.
 */
function parseValidatedInt(
  raw: string,
  minVal: number,
  maxVal: number
): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return {
      ok: false,
      error: `[Error] Input cannot be empty. Enter an integer between ${minVal} and ${maxVal}.`,
    };
  }

  if (!/^[+-]?\d+$/.test(trimmed)) {
    return {
      ok: false,
      error: '[Error] Invalid integer. Please enter digits only.',
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < minVal || parsed > maxVal) {
    return {
      ok: false,
      error: `[Error] Choice out of range. Enter a value from ${minVal} to ${maxVal}.`,
    };
  }

  return { ok: true, value: parsed };
}

/**
 * Mirrors C's readValidatedDouble(prompt) using fgets + strtod + isfinite rules.
 */
function parseValidatedDouble(
  raw: string
): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return {
      ok: false,
      error: '[Error] Input cannot be empty. Please enter a valid number.',
    };
  }

  // Strict decimal/scientific floating-point syntax matching strtod for finite numbers
  const validNumberPattern = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
  if (!validNumberPattern.test(trimmed)) {
    return {
      ok: false,
      error: '[Error] Invalid number. Example valid inputs: 42, -3.5, 0.25',
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return {
      ok: false,
      error: '[Error] Invalid number. Example valid inputs: 42, -3.5, 0.25',
    };
  }

  return { ok: true, value: parsed };
}

export function stepConsoleEngine(
  state: ConsoleEngineState,
  rawInput: string
): ConsoleEngineState {
  if (state.step === 'EXITED') {
    return state;
  }

  const echoedLine: { kind: LineKind; text: string } = {
    kind: 'prompt-echo',
    text: `${state.currentPrompt}${rawInput}`,
  };

  const outputs: Array<{ kind: LineKind; text: string }> = [echoedLine];

  switch (state.step) {
    case 'MAIN_MENU': {
      const res = parseValidatedInt(rawInput, 1, 3);
      if (!res.ok) {
        outputs.push({ kind: 'error', text: res.error });
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          lines,
          nextLineId: nextId,
          activeSection: 'readInt',
        };
      }

      if (res.value === 1) {
        outputs.push(...CALC_MENU_LINES.map((text) => ({ kind: 'menu' as const, text })));
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          step: 'CALC_MENU',
          activeSection: 'calculator',
          lines,
          nextLineId: nextId,
          currentPrompt: 'Choose operation (1-6): ',
        };
      }

      if (res.value === 2) {
        outputs.push(...CONV_MENU_LINES.map((text) => ({ kind: 'menu' as const, text })));
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          step: 'CONV_MENU',
          activeSection: 'converter',
          lines,
          nextLineId: nextId,
          currentPrompt: 'Choose conversion (1-8): ',
        };
      }

      outputs.push({ kind: 'info', text: '' });
      outputs.push({ kind: 'info', text: 'Exiting application. Goodbye!' });
      const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
      return {
        ...state,
        step: 'EXITED',
        activeSection: 'main',
        lines,
        nextLineId: nextId,
        currentPrompt: '',
      };
    }

    case 'CALC_MENU': {
      const res = parseValidatedInt(rawInput, 1, 6);
      if (!res.ok) {
        outputs.push({ kind: 'error', text: res.error });
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          lines,
          nextLineId: nextId,
          activeSection: 'readInt',
        };
      }

      if (res.value === 6) {
        outputs.push(...MAIN_MENU_LINES.map((text) => ({ kind: 'menu' as const, text })));
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          step: 'MAIN_MENU',
          activeSection: 'main',
          lines,
          nextLineId: nextId,
          currentPrompt: 'Select an option (1-3): ',
        };
      }

      const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
      return {
        ...state,
        step: 'CALC_NUM_A',
        activeSection: 'calculator',
        pendingOp: res.value,
        lines,
        nextLineId: nextId,
        currentPrompt: 'Enter first number (a): ',
      };
    }

    case 'CALC_NUM_A': {
      const res = parseValidatedDouble(rawInput);
      if (!res.ok) {
        outputs.push({ kind: 'error', text: res.error });
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          lines,
          nextLineId: nextId,
          activeSection: 'readDouble',
        };
      }

      const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
      return {
        ...state,
        step: 'CALC_NUM_B',
        activeSection: 'calculator',
        operandA: res.value,
        lines,
        nextLineId: nextId,
        currentPrompt: 'Enter second number (b): ',
      };
    }

    case 'CALC_NUM_B': {
      const res = parseValidatedDouble(rawInput);
      if (!res.ok) {
        outputs.push({ kind: 'error', text: res.error });
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          lines,
          nextLineId: nextId,
          activeSection: 'readDouble',
        };
      }

      const a = state.operandA;
      const b = res.value;
      const op = state.pendingOp;

      if (op === 1) {
        outputs.push({
          kind: 'result',
          text: `Result: ${a.toFixed(4)} + ${b.toFixed(4)} = ${(a + b).toFixed(4)}`,
        });
      } else if (op === 2) {
        outputs.push({
          kind: 'result',
          text: `Result: ${a.toFixed(4)} - ${b.toFixed(4)} = ${(a - b).toFixed(4)}`,
        });
      } else if (op === 3) {
        outputs.push({
          kind: 'result',
          text: `Result: ${a.toFixed(4)} * ${b.toFixed(4)} = ${(a * b).toFixed(4)}`,
        });
      } else if (op === 4) {
        if (b === 0) {
          outputs.push({
            kind: 'error',
            text: '[Error] Division by zero is undefined.',
          });
        } else {
          outputs.push({
            kind: 'result',
            text: `Result: ${a.toFixed(4)} / ${b.toFixed(4)} = ${(a / b).toFixed(4)}`,
          });
        }
      } else if (op === 5) {
        if (a === 0 && b < 0) {
          outputs.push({
            kind: 'error',
            text: '[Error] Zero raised to a negative power is undefined.',
          });
        } else if (a < 0 && Math.floor(b) !== b) {
          outputs.push({
            kind: 'error',
            text: '[Error] Negative base with non-integer exponent yields a complex result.',
          });
        } else {
          const powRes = Math.pow(a, b);
          if (!Number.isFinite(powRes)) {
            outputs.push({
              kind: 'error',
              text: '[Error] Result overflows double precision range.',
            });
          } else {
            outputs.push({
              kind: 'result',
              text: `Result: ${a.toFixed(4)} ^ ${b.toFixed(4)} = ${powRes.toFixed(4)}`,
            });
          }
        }
      }

      outputs.push(...CALC_MENU_LINES.map((text) => ({ kind: 'menu' as const, text })));
      const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
      return {
        ...state,
        step: 'CALC_MENU',
        activeSection: 'calculator',
        lines,
        nextLineId: nextId,
        currentPrompt: 'Choose operation (1-6): ',
      };
    }

    case 'CONV_MENU': {
      const res = parseValidatedInt(rawInput, 1, 8);
      if (!res.ok) {
        outputs.push({ kind: 'error', text: res.error });
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          lines,
          nextLineId: nextId,
          activeSection: 'readInt',
        };
      }

      if (res.value === 8) {
        outputs.push(...MAIN_MENU_LINES.map((text) => ({ kind: 'menu' as const, text })));
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          step: 'MAIN_MENU',
          activeSection: 'main',
          lines,
          nextLineId: nextId,
          currentPrompt: 'Select an option (1-3): ',
        };
      }

      const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
      return {
        ...state,
        step: 'CONV_VALUE',
        activeSection: 'converter',
        pendingOp: res.value,
        lines,
        nextLineId: nextId,
        currentPrompt: 'Enter value to convert: ',
      };
    }

    case 'CONV_VALUE': {
      const res = parseValidatedDouble(rawInput);
      if (!res.ok) {
        outputs.push({ kind: 'error', text: res.error });
        const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
        return {
          ...state,
          lines,
          nextLineId: nextId,
          activeSection: 'readDouble',
        };
      }

      const v = res.value;
      const choice = state.pendingOp;

      if (choice === 1) {
        if (v < -273.15) {
          outputs.push({
            kind: 'error',
            text: '[Error] Temperature cannot be below absolute zero (-273.15 C).',
          });
        } else {
          const c = (v * 9) / 5 + 32;
          outputs.push({ kind: 'result', text: `Result: ${v.toFixed(2)} C = ${c.toFixed(2)} F` });
        }
      } else if (choice === 2) {
        if (v < -459.67) {
          outputs.push({
            kind: 'error',
            text: '[Error] Temperature cannot be below absolute zero (-459.67 F).',
          });
        } else {
          const c = ((v - 32) * 5) / 9;
          outputs.push({ kind: 'result', text: `Result: ${v.toFixed(2)} F = ${c.toFixed(2)} C` });
        }
      } else if (choice === 3) {
        if (v < -273.15) {
          outputs.push({
            kind: 'error',
            text: '[Error] Temperature cannot be below absolute zero (-273.15 C).',
          });
        } else {
          const c = v + 273.15;
          outputs.push({ kind: 'result', text: `Result: ${v.toFixed(2)} C = ${c.toFixed(2)} K` });
        }
      } else if (choice === 4) {
        if (v < 0) {
          outputs.push({ kind: 'error', text: '[Error] Distance cannot be negative.' });
        } else {
          const c = v * 0.621371;
          outputs.push({
            kind: 'result',
            text: `Result: ${v.toFixed(4)} km = ${c.toFixed(4)} mi`,
          });
        }
      } else if (choice === 5) {
        if (v < 0) {
          outputs.push({ kind: 'error', text: '[Error] Distance cannot be negative.' });
        } else {
          const c = v / 0.621371;
          outputs.push({
            kind: 'result',
            text: `Result: ${v.toFixed(4)} mi = ${c.toFixed(4)} km`,
          });
        }
      } else if (choice === 6) {
        if (v < 0) {
          outputs.push({ kind: 'error', text: '[Error] Mass cannot be negative.' });
        } else {
          const c = v * 2.20462;
          outputs.push({
            kind: 'result',
            text: `Result: ${v.toFixed(4)} kg = ${c.toFixed(4)} lb`,
          });
        }
      } else if (choice === 7) {
        if (v < 0) {
          outputs.push({ kind: 'error', text: '[Error] Mass cannot be negative.' });
        } else {
          const c = v / 2.20462;
          outputs.push({
            kind: 'result',
            text: `Result: ${v.toFixed(4)} lb = ${c.toFixed(4)} kg`,
          });
        }
      }

      outputs.push(...CONV_MENU_LINES.map((text) => ({ kind: 'menu' as const, text })));
      const { lines, nextId } = appendLines(state.lines, state.nextLineId, outputs);
      return {
        ...state,
        step: 'CONV_MENU',
        activeSection: 'converter',
        lines,
        nextLineId: nextId,
        currentPrompt: 'Choose conversion (1-8): ',
      };
    }
  }
}
