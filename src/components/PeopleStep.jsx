import { useState } from 'react';

export default function PeopleStep({ people, onAddPerson, onDeletePerson, onNext, onBack }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  function handleAdd() {
    if (!name.trim()) { setError('Please enter a name.'); return; }
    onAddPerson(name.trim());
    setName('');
    setError('');
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleAdd();
  }

  function handleNext() {
    if (people.length === 0) { setError('Add at least one person before continuing.'); return; }
    setError('');
    onNext();
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Add People</h2>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Person's name"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent"
          />
          <button
            onClick={handleAdd}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-xl transition-colors"
          >
            + Add
          </button>
        </div>

        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

        {people.length > 0 && (
          <ul className="mt-4 space-y-2">
            {people.map(person => (
              <li key={person.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                    style={{ backgroundColor: person.color }}
                  >
                    {person.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-gray-800 font-medium">{person.name}</span>
                </div>
                <button
                  onClick={() => onDeletePerson(person.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors text-lg leading-none"
                  aria-label="Remove person"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-4 rounded-2xl text-base transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={handleNext}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-2xl text-base transition-colors"
        >
          Next: Assign Items →
        </button>
      </div>
    </div>
  );
}
