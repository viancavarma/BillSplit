/** Parse a tax string that may contain '+'-separated values, e.g. "3.50 + 1.20" */
export function parseTaxString(taxStr) {
  if (taxStr === null || taxStr === undefined || taxStr === '') return 0;
  const str = String(taxStr).trim();
  if (str === '') return 0;
  return str.split('+').reduce((sum, part) => {
    const val = parseFloat(part.trim());
    return sum + (isNaN(val) ? 0 : val);
  }, 0);
}

/**
 * tipMode: 'proportional' — each person pays tip proportional to their item subtotal
 *          'equal'        — tip is divided equally among all people
 */
export function calculateResults({ items, tax, tip, people, assignments, tipMode = 'proportional' }) {
  const subtotal = items.reduce((sum, item) => sum + item.price * (item.count || 1), 0);

  const personSubtotals = {};
  people.forEach(p => (personSubtotals[p.id] = 0));

  items.forEach(item => {
    const itemTotal = item.price * (item.count || 1);
    const assignedPeople = assignments[item.id] || [];
    if (assignedPeople.length === 0) return;
    const share = itemTotal / assignedPeople.length;
    assignedPeople.forEach(pid => {
      personSubtotals[pid] += share;
    });
  });

  const equalTipShare = people.length > 0 ? tip / people.length : 0;

  return people.map(person => {
    const personSubtotal = personSubtotals[person.id];
    const proportion = subtotal > 0 ? personSubtotal / subtotal : 0;
    const personTax = tax * proportion;
    const personTip = tipMode === 'equal' ? equalTipShare : tip * proportion;
    const personTotal = personSubtotal + personTax + personTip;

    return {
      person,
      itemizedCharges: items
        .filter(item => (assignments[item.id] || []).includes(person.id))
        .map(item => {
          const itemTotal = item.price * (item.count || 1);
          const splitCount = (assignments[item.id] || []).length;
          return {
            name: item.name,
            count: item.count || 1,
            fullPrice: itemTotal,
            splitCount,
            amountCharged: itemTotal / splitCount,
          };
        }),
      subtotal: personSubtotal,
      tax: personTax,
      tip: personTip,
      total: personTotal,
    };
  });
}

export function formatCurrency(amount, symbol = '$') {
  return `${symbol}${amount.toFixed(2)}`;
}
