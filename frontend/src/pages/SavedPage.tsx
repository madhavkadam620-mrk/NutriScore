import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { readFoods, removeFood } from '../services/library.service';
import { Button } from '../components/ui/Button';
export const SavedPage: React.FC = () => {
  const { user } = useAuth(); const id = user?.id || '';
  const [rows, setRows] = useState(() => readFoods(id, 'saved'));
  const [error, setError] = useState('');
  return <div className="space-y-5"><h1 className="text-2xl font-bold">Saved & Bookmarked Foods</h1><p>Bookmarks stored on this browser for your account.</p>{error && <p role="alert">{error}</p>}{!rows.length && <p>No bookmarks yet. Save a product from its analysis page.</p>}{rows.map(r => <div key={r.barcode} className="rounded-lg border bg-white p-4 space-y-2"><strong>{r.name}</strong><p>{r.brand}</p><Link className="underline mr-4" to={`/analysis/${encodeURIComponent(r.barcode)}`}>View Nutritional Profile</Link><Button variant="outline" onClick={() => { try { removeFood(id,r.barcode); setRows(readFoods(id,'saved')); } catch { setError('Unable to update browser storage.'); } }}>Remove</Button></div>)}</div>;
};
