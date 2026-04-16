import { useState } from 'react';
import { calculateResults, formatCurrency } from '../utils/calculations';

export default function ResultsStep({ items, tax, tip, tipMode, people, assignments, onStartOver, currencySymbol }) {
  const [copied, setCopied] = useState(false);
  const results = calculateResults({ items, tax, tip, people, assignments, tipMode });
  const grandTotal = results.reduce((sum, r) => sum + r.total, 0);

  const fmt = (n) => formatCurrency(n, currencySymbol);
  const tipLabel = tipMode === 'equal' ? 'Tip (equal)' : 'Tip (proportional)';

  function buildCopySummary() {
    let text = '🧾 Bill Split Summary\n\n';
    results.forEach(r => {
      text += `${r.person.name}:\n`;
      r.itemizedCharges.forEach(charge => {
        const countNote = charge.count > 1 ? ` ×${charge.count}` : '';
        const splitNote = charge.splitCount > 1 ? ` (split ${charge.splitCount})` : '';
        text += `  - ${charge.name}${countNote}${splitNote}: ${fmt(charge.amountCharged)}\n`;
      });
      text += `  Subtotal: ${fmt(r.subtotal)}\n`;
      if (tax > 0) text += `  Tax: ${fmt(r.tax)}\n`;
      if (tip > 0) text += `  ${tipLabel}: ${fmt(r.tip)}\n`;
      text += `  Total: ${fmt(r.total)}\n\n`;
    });
    text += `Grand Total: ${fmt(grandTotal)}`;
    return text;
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildCopySummary());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available
    }
  }

  return (
    <div className="space-y-4">
      {results.map(r => (
        <div
          key={r.person.id}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          style={{ borderLeftWidth: '4px', borderLeftColor: r.person.color }}
        >
          <div className="p-4">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-base flex-shrink-0"
                style={{ backgroundColor: r.person.color }}
              >
                {r.person.name.charAt(0).toUpperCase()}
              </div>
              <h3 className="font-semibold text-gray-900 text-lg">{r.person.name}</h3>
            </div>

            {r.itemizedCharges.length > 0 ? (
              <div className="space-y-1 mb-3">
                {r.itemizedCharges.map((charge, i) => (
                  <div key={i} className="flex justify-between text-sm text-gray-600">
                    <span>
                      {charge.name}
                      {charge.count > 1 && (
                        <span className="text-indigo-500 ml-1">×{charge.count}</span>
                      )}
                      {charge.splitCount > 1 && (
                        <span className="text-gray-400 ml-1">(÷{charge.splitCount})</span>
                      )}
                    </span>
                    <span className="font-medium tabular-nums">{fmt(charge.amountCharged)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 mb-3 italic">No items assigned</p>
            )}

            <div className="border-t border-gray-100 pt-3 space-y-1">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Items subtotal</span>
                <span className="tabular-nums">{fmt(r.subtotal)}</span>
              </div>
              {tax > 0 && (
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Tax (proportional)</span>
                  <span className="tabular-nums">{fmt(r.tax)}</span>
                </div>
              )}
              {tip > 0 && (
                <div className="flex justify-between text-sm text-gray-500">
                  <span>{tipLabel}</span>
                  <span className="tabular-nums">{fmt(r.tip)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-900 text-base pt-1 border-t border-gray-100">
                <span>Total owed</span>
                <span className="tabular-nums">{fmt(r.total)}</span>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Grand total */}
      <div className="bg-gray-900 text-white rounded-2xl px-5 py-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="font-bold text-lg">Grand Total</div>
            <div className="text-gray-400 text-xs mt-0.5">May differ by ±0.01 due to rounding</div>
          </div>
          <span className="font-bold text-2xl tabular-nums">{fmt(grandTotal)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={handleCopy}
          className={`flex-1 font-semibold py-4 rounded-2xl text-base transition-all flex items-center justify-center gap-2
            ${copied
              ? 'bg-emerald-500 text-white'
              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}
          `}
        >
          {copied ? (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy Summary
            </>
          )}
        </button>
        <button
          onClick={onStartOver}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-2xl text-base transition-colors"
        >
          Start Over
        </button>
      </div>
    </div>
  );
}
