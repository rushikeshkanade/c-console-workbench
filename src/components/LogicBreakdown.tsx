import React from 'react';

const VALIDATION_RULES = [
  {
    functionName: 'readValidatedInt()',
    technique: 'fgets() + strtol()',
    checks: 'Rejects empty input, non-digits ("abc"), trailing text ("12xyz"), overflow, and out-of-bounds menu numbers.',
  },
  {
    functionName: 'readValidatedDouble()',
    technique: 'fgets() + strtod()',
    checks: 'Rejects empty input, invalid tokens, numeric overflow (ERANGE), and NaN/Infinity via isfinite().',
  },
  {
    functionName: 'clearRemainingLine()',
    technique: 'strchr() + getchar() flush',
    checks: 'Flushes unread stdin characters up to newline when user input exceeds the 128-byte buffer.',
  },
  {
    functionName: 'runCalculatorMenu()',
    technique: 'Mathematical domain guards',
    checks: 'Blocks division by zero, 0 raised to a negative power, and negative bases with fractional exponents.',
  },
  {
    functionName: 'runConverterMenu()',
    technique: 'Physical domain bounds',
    checks: 'Blocks temperatures below absolute zero (-273.15 C / -459.67 F) and negative distance or mass values.',
  },
];

export const LogicBreakdown: React.FC = () => {
  return (
    <div className="space-y-10">
      <section id="validation-logic" className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="max-w-3xl mb-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Input Validation & Program Logic
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            In standard C console programs, calling <code className="font-mono text-slate-800">scanf("%d", &choice)</code> leaves
            invalid characters in <code className="font-mono text-slate-800">stdin</code> and causes infinite loops. This application
            reads entire lines safely with <code className="font-mono text-slate-800">fgets()</code> and validates tokens using{' '}
            <code className="font-mono text-slate-800">strtol()</code> and <code className="font-mono text-slate-800">strtod()</code>.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 pr-4">C Function</th>
                <th className="py-3 px-4">Validation Mechanism</th>
                <th className="py-3 pl-4">Handled Edge Cases</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {VALIDATION_RULES.map((rule) => (
                <tr key={rule.functionName} className="hover:bg-slate-50/80">
                  <td className="py-3.5 pr-4 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
                    {rule.functionName}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                    {rule.technique}
                  </td>
                  <td className="py-3.5 pl-4 text-slate-600">
                    {rule.checks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="compile-guide" className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Compile & Run Locally with GCC
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              The downloaded <code className="font-mono text-slate-800">console_app.c</code> file uses pure ISO C11 standard libraries
              and compiles cleanly with strict warnings enabled (<code className="font-mono text-slate-800">-Wall -Wextra</code>).
              Link the math library using <code className="font-mono text-slate-800">-lm</code> for <code className="font-mono text-slate-800">pow()</code> and{' '}
              <code className="font-mono text-slate-800">floor()</code>.
            </p>
          </div>

          <div className="bg-[#0F172A] text-slate-200 rounded-lg p-4 font-mono text-xs leading-relaxed overflow-x-auto">
            <div className="text-slate-400"># Compile with strict C11 warnings</div>
            <div className="text-sky-300 mt-1">
              gcc -std=c11 -Wall -Wextra console_app.c -o console_app -lm
            </div>
            <div className="text-slate-400 mt-4"># Execute in your terminal</div>
            <div className="text-emerald-300 mt-1">./console_app</div>
          </div>
        </div>
      </section>
    </div>
  );
};
