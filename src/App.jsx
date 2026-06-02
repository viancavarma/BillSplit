import { useState } from 'react';
import StepIndicator, { MobileStepIndicator } from './components/StepIndicator';
import ItemsStep from './components/ItemsStep';
import PeopleStep from './components/PeopleStep';
import AssignStep from './components/AssignStep';
import ResultsStep from './components/ResultsStep';
import { CURRENCIES } from './utils/constants';
import { parseTaxString } from './utils/calculations';

const PERSON_COLORS = [
  '#F87171', '#FB923C', '#FBBF24', '#34D399',
  '#38BCD8', '#818CF8', '#E879F9', '#A3E635',
];

const initialState = {
  step: 1,
  items: [],        // [{ id, name, price, count }]
  taxString: '',    // raw string, supports "3.50 + 1.20"
  tip: 0,
  tipMode: 'proportional', // 'proportional' | 'equal'
  people: [],       // [{ id, name, color }]
  assignments: {},  // { [itemId]: [personId, ...] }
  currency: 'USD',
};

export default function App() {
  const [state, setState] = useState(initialState);

  const currencyObj = CURRENCIES.find(c => c.code === state.currency) ?? CURRENCIES[0];
  const currencySymbol = currencyObj.symbol;
  const tax = parseTaxString(state.taxString);

  function addItem(name, price, count) {
    setState(s => ({
      ...s,
      items: [...s.items, { id: crypto.randomUUID(), name, price, count }],
    }));
  }

  function deleteItem(id) {
    setState(s => {
      const assignments = { ...s.assignments };
      delete assignments[id];
      return { ...s, items: s.items.filter(i => i.id !== id), assignments };
    });
  }

  function addPerson(name) {
    setState(s => ({
      ...s,
      people: [
        ...s.people,
        { id: crypto.randomUUID(), name, color: PERSON_COLORS[s.people.length % PERSON_COLORS.length] },
      ],
    }));
  }

  function deletePerson(id) {
    setState(s => {
      const assignments = {};
      Object.entries(s.assignments).forEach(([itemId, pids]) => {
        assignments[itemId] = pids.filter(pid => pid !== id);
      });
      return { ...s, people: s.people.filter(p => p.id !== id), assignments };
    });
  }

  function toggleAssignment(itemId, personId) {
    setState(s => {
      const current = s.assignments[itemId] || [];
      const updated = current.includes(personId)
        ? current.filter(pid => pid !== personId)
        : [...current, personId];
      return { ...s, assignments: { ...s.assignments, [itemId]: updated } };
    });
  }

  function handleScanResult({ items = [], tax = 0, tip = 0 }) {
    setState(s => ({
      ...s,
      items: [
        ...s.items,
        ...items.map(item => ({
          id: crypto.randomUUID(),
          name: item.name,
          price: Number(item.price) || 0,
          count: Math.max(1, Math.round(Number(item.count)) || 1),
        })),
      ],
      taxString: tax > 0 ? String(tax) : s.taxString,
      tip: tip > 0 ? Number(tip) : s.tip,
    }));
  }

  function goToStep(step) { setState(s => ({ ...s, step })); }
  function startOver() { setState(initialState); }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-20 h-14 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center h-full px-4">
          <span className="font-bold text-xl tracking-tight text-gray-900">BillSplit</span>
        </div>
      </header>

      {/* ── Page body: vertical sidebar + content ── */}
      <div className="flex">
        <StepIndicator currentStep={state.step} />

        <div className="flex-1 min-w-0">
          <MobileStepIndicator currentStep={state.step} />

          <main className="py-6">
            <div className="max-w-lg mx-auto px-4">
              {state.step === 1 && (
                <ItemsStep
                  items={state.items}
                  taxString={state.taxString}
                  tip={state.tip}
                  tipMode={state.tipMode}
                  currency={state.currency}
                  currencySymbol={currencySymbol}
                  onAddItem={addItem}
                  onDeleteItem={deleteItem}
                  onSetTaxString={v => setState(s => ({ ...s, taxString: v }))}
                  onSetTip={v => setState(s => ({ ...s, tip: v }))}
                  onSetTipMode={v => setState(s => ({ ...s, tipMode: v }))}
                  onSetCurrency={v => setState(s => ({ ...s, currency: v }))}
                  onScanResult={handleScanResult}
                  onNext={() => goToStep(2)}
                />
              )}

              {state.step === 2 && (
                <PeopleStep
                  people={state.people}
                  onAddPerson={addPerson}
                  onDeletePerson={deletePerson}
                  onNext={() => goToStep(3)}
                  onBack={() => goToStep(1)}
                />
              )}

              {state.step === 3 && (
                <AssignStep
                  items={state.items}
                  people={state.people}
                  assignments={state.assignments}
                  currencySymbol={currencySymbol}
                  onToggleAssignment={toggleAssignment}
                  onNext={() => goToStep(4)}
                  onBack={() => goToStep(2)}
                />
              )}

              {state.step === 4 && (
                <ResultsStep
                  items={state.items}
                  tax={tax}
                  tip={state.tip}
                  tipMode={state.tipMode}
                  people={state.people}
                  assignments={state.assignments}
                  currencySymbol={currencySymbol}
                  onStartOver={startOver}
                />
              )}
            </div>
          </main>
        </div>
      </div>

    </div>
  );
}
