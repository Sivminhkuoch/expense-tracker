export function getSampleTransactions() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = (day) => `${y}-${m}-${String(day).padStart(2, '0')}`;

  return [
    { id: 's-1', date: d(1), title: 'Monthly Salary', type: 'income', category: 'Salary', amount: 400, note: 'Main paycheck' },
    { id: 's-2', date: d(2), title: 'Room Rent', type: 'expense', category: 'Rent & Bills', amount: 100, note: 'Monthly rent' },
    { id: 's-3', date: d(3), title: 'Electricity & Water', type: 'expense', category: 'Rent & Bills', amount: 18.5, note: '' },
    { id: 's-4', date: d(5), title: 'Iced Latte & Breakfast', type: 'expense', category: 'Food & Drink', amount: 3.5, note: 'Morning coffee' },
    { id: 's-5', date: d(7), title: 'Fuel Fill-up', type: 'expense', category: 'Transport', amount: 5.0, note: 'Motorbike gas' },
    { id: 's-6', date: d(10), title: 'Freelance Bug Fix', type: 'income', category: 'Freelance', amount: 65, note: 'Laravel API fix' },
    { id: 's-7', date: d(12), title: 'Skincare Refill', type: 'expense', category: 'Skincare & Health', amount: 22.0, note: 'Sunscreen & toner' },
    { id: 's-8', date: d(14), title: 'Dinner with Friends', type: 'expense', category: 'Food & Drink', amount: 14.0, note: '' },
  ];
}