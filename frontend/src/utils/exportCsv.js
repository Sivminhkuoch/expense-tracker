export function exportTransactionsCsv(list, filename) {
  if (!list.length) return;
  const rows = [
    ['Date', 'Title', 'Type', 'Category', 'Amount', 'Note'],
    ...list.map((t) => [
      t.tx_date,
      `"${String(t.title).replace(/"/g, '""')}"`,
      t.type,
      t.category,
      Number(t.amount).toFixed(2),
      `"${String(t.note || '').replace(/"/g, '""')}"`,
    ]),
  ];
  const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}