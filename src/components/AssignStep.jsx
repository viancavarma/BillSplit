import { formatCurrency } from '../utils/calculations';

export default function AssignStep({ items, people, assignments, onToggleAssignment, onNext, onBack, currencySymbol }) {
  const unassigned = items.filter(item => (assignments[item.id] || []).length === 0);

  const personTotals = {};
  people.forEach(p => (personTotals[p.id] = 0));
  items.forEach(item => {
    const itemTotal = item.price * (item.count || 1);
    const assigned = assignments[item.id] || [];
    if (assigned.length === 0) return;
    const share = itemTotal / assigned.length;
    assigned.forEach(pid => { personTotals[pid] += share; });
  });

  const fmt = (n) => formatCurrency(n, currencySymbol);

  return (
    <div className="space-y-4 pb-40">
      {unassigned.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-center gap-2">
          <span className="text-amber-500 text-lg">⚠</span>
          <span className="text-amber-700 text-sm font-medium">
            {unassigned.length} item{unassigned.length > 1 ? 's' : ''} not yet assigned
          </span>
        </div>
      )}

      <div className="space-y-3">
        {items.map(item => {
          const itemTotal = item.price * (item.count || 1);
          const assigned = assignments[item.id] || [];
          const isUnassigned = assigned.length === 0;

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border shadow-sm p-4 transition-all
                ${isUnassigned ? 'border-amber-300' : 'border-gray-100'}
              `}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-800">{item.name}</span>
                  {(item.count || 1) > 1 && (
                    <span className="text-xs font-semibold text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                      ×{item.count}
                    </span>
                  )}
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <span className="font-bold text-gray-900">{fmt(itemTotal)}</span>
                  {assigned.length > 1 && (
                    <div className="text-xs text-gray-500 mt-0.5">
                      {fmt(itemTotal / assigned.length)} each
                    </div>
                  )}
                </div>
              </div>

              {isUnassigned && (
                <div className="text-xs text-amber-600 font-medium mb-2">⚠ Unassigned</div>
              )}

              <div className="flex flex-wrap gap-2">
                {people.map(person => {
                  const isActive = assigned.includes(person.id);
                  return (
                    <button
                      key={person.id}
                      onClick={() => onToggleAssignment(item.id, person.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all border
                        ${isActive
                          ? 'text-white border-transparent shadow-sm'
                          : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'}
                      `}
                      style={isActive ? { backgroundColor: person.color, borderColor: person.color } : {}}
                    >
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
                          ${isActive ? 'bg-white/30' : 'text-white'}
                        `}
                        style={!isActive ? { backgroundColor: person.color } : {}}
                      >
                        {person.name.charAt(0).toUpperCase()}
                      </div>
                      {person.name}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Fixed footer — offset for sidebar on md+ */}
      <div className="fixed bottom-0 left-0 right-0 md:left-44 bg-white border-t border-gray-200 shadow-lg">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="text-xs text-gray-500 font-medium mb-2">Running totals (items only)</div>
          <div className="flex gap-3 overflow-x-auto pb-1 mb-3">
            {people.map(person => (
              <div key={person.id} className="flex items-center gap-1.5 flex-shrink-0">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: person.color }}
                >
                  {person.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-gray-800">
                  {fmt(personTotals[person.id])}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onBack}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl text-base transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={onNext}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl text-base transition-colors"
            >
              Calculate →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
