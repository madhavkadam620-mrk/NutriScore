import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { readFoods } from '../services/library.service';
import { Button } from '../components/ui/Button';
export const HistoryPage: React.FC = () => {
  const { user } = useAuth();
  const rows = readFoods(user?.id || '', 'history');
  const exportCSV = () => {
    const cell = (s: string) => '"' + (/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"';
    const csv = ['Date,Barcode,Product,Brand', ...rows.map(r => [r.date,r.barcode,r.name,r.brand || ''].map(cell).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a'); a.href=url; a.download='scan-history.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <div className="space-y-5"><h1 className="text-2xl font-bold">Scan & Analysis History</h1><p>Recent product lookups saved on this browser for your account.</p><Button onClick={exportCSV} disabled={!rows.length}>Export CSV</Button>{!rows.length && <p>No scans yet. <Link to="/scanner">Scan a product</Link>.</p>}{rows.map(r => <div key={r.barcode} className="rounded-lg border bg-white p-4 flex justify-between"><div><strong>{r.name}</strong><p>{r.barcode} · {new Date(r.date).toLocaleString()}</p></div><Link className="underline" to={`/analysis/${encodeURIComponent(r.barcode)}`}>Inspect</Link></div>)}</div>;
};
