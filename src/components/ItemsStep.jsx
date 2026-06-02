import { useState } from 'react';
import { formatCurrency, parseTaxString } from '../utils/calculations';
import { CURRENCIES } from '../utils/constants';
import ReceiptScanner from './ReceiptScanner';

export default function ItemsStep({
  items, taxString, tip, tipMode, currency,
  onAddItem, onDeleteItem, onSetTaxString, onSetTip, onSetTipMode, onSetCurrency, onNext,
  onScanResult,
  currencySymbol,
}) {
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCount, setItemCount] = useState(1);
  const [error, setError] = useState('');
  const [showScanner, setShowScanner] = useState(false);

  const tax = parseTaxString(taxString);
  const subtotal = items.reduce((sum, item) => sum + item.price * (item.count || 1), 0);
  const total = subtotal + tax + tip;

  function handleAdd() {
    if (!itemName.trim()) { setError('Please enter an item name.'); return; }
    const price = parseFloat(itemPrice);
    if (isNaN(price) || price <= 0) { setError('Please enter a valid price.'); return; }
    const count = Math.max(1, Math.round(itemCount) || 1);
    onAddItem(itemName.trim(), price, count);
    setItemName('');
    setItemPrice('');
    setItemCount(1);
    setError('');
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleAdd();
  }

  function handleNext() {
    if (items.length === 0) { setError('Add at least one item before continuing.'); return; }
    setError('');
    onNext();
  }

  const fmt = (n) => formatCurrency(n, currencySymbol);

  return (
    <div className="space-y-4">
      {/* Add Bill Items card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        {/* Card header: title + scan button + currency selector */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Add Bill Items</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowScanner(true)}
              className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Scan Receipt
            </button>
            <select
            value={currency}
            onChange={e => onSetCurrency(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 cursor-pointer"
          >
            {CURRENCIES.map(c => (
              <option key={c.code} value={c.code}>{c.label}</option>
            ))}
            </select>
          </div>
        </div>

        {/* Input row: name | qty | price | add */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Item name"
            value={itemName}
            onChange={e => setItemName(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 min-w-0 border border-gray-200 rounded-xl px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent"
          />
          <input
            type="number"
            placeholder="Qty"
            value={itemCount}
            onChange={e => setItemCount(Math.max(1, parseInt(e.target.value) || 1))}
            onKeyDown={handleKeyDown}
            min="1"
            step="1"
            className="w-14 border border-gray-200 rounded-xl px-2 py-3 text-base text-center focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent"
          />
          <input
            type="number"
            placeholder="Price"
            value={itemPrice}
            onChange={e => setItemPrice(e.target.value)}
            onKeyDown={handleKeyDown}
            min="0"
            step="0.01"
            className="w-24 border border-gray-200 rounded-xl px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent"
          />
          <button
            onClick={handleAdd}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-3 py-3 rounded-xl transition-colors whitespace-nowrap text-sm"
          >
            + Add
          </button>
        </div>

        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

        {items.length > 0 && (
          <ul className="mt-4 space-y-2">
            {items.map(item => {
              const itemTotal = item.price * (item.count || 1);
              return (
                <li key={item.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-gray-800 font-medium truncate">{item.name}</span>
                    {(item.count || 1) > 1 && (
                      <span className="text-xs font-semibold text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-md flex-shrink-0">
                        ×{item.count}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                    <span className="text-gray-700 font-semibold">{fmt(itemTotal)}</span>
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors text-lg leading-none"
                      aria-label="Delete item"
                    >
                      ×
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Tax & Tip card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Tax & Tip</h2>
        <div className="grid grid-cols-2 gap-3">
          {/* Tax */}
          <div>
            <label className="text-sm text-gray-500 block mb-1">
              Tax
              <span className="text-gray-400 font-normal ml-1">(+ to combine)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. 3.50 + 1.20"
              value={taxString}
              onChange={e => onSetTaxString(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent"
            />
          </div>

          {/* Tip + split mode toggle */}
          <div>
            <label className="text-sm text-gray-500 block mb-1">Tip</label>
            <input
              type="number"
              placeholder="0.00"
              value={tip || ''}
              onChange={e => onSetTip(parseFloat(e.target.value) || 0)}
              min="0"
              step="0.01"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent"
            />
            {/* Tip split mode segmented control */}
            <div className="flex mt-2 rounded-lg overflow-hidden border border-gray-200 text-xs font-medium">
              <button
                onClick={() => onSetTipMode('proportional')}
                className={`flex-1 py-1.5 transition-colors
                  ${tipMode === 'proportional'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-500 hover:bg-gray-50'}
                `}
              >
                Proportional
              </button>
              <button
                onClick={() => onSetTipMode('equal')}
                className={`flex-1 py-1.5 border-l border-gray-200 transition-colors
                  ${tipMode === 'equal'
                    ? 'bg-indigo-600 text-white border-l-indigo-600'
                    : 'bg-white text-gray-500 hover:bg-gray-50'}
                `}
              >
                Per head
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live total */}
      <div className="bg-indigo-50 rounded-2xl border border-indigo-100 px-5 py-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Subtotal</span><span>{fmt(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Tax</span><span>{fmt(tax)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Tip</span><span>{fmt(tip)}</span>
        </div>
        <div className="flex justify-between font-bold text-gray-900 text-lg border-t border-indigo-200 pt-2">
          <span>Total</span><span>{fmt(total)}</span>
        </div>
      </div>

      <button
        onClick={handleNext}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-2xl text-base transition-colors"
      >
        Next: Add People →
      </button>

      {showScanner && (
        <ReceiptScanner
          onScan={onScanResult}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}
