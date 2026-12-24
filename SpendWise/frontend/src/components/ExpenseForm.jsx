import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Education',
  'Entertainment',
  'Bills & Utilities',
  'Health',
  'Travel',
  'Subscriptions',
  'Other',
];

const PAYMENTS = ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Other'];

export default function ExpenseForm({ initial, onSaved }) {
  const [f, setF] = useState(
    initial || {
      title: '',
      amount: '',
      category: 'Food',
      payment_method: 'UPI',
      date: new Date().toISOString().slice(0, 10),
      notes: '',
    }
  );
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    if (initial) setF(initial);
  }, [initial]);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setSaving(true);
    try {
      if (initial) {
        await api.put(`expenses/${initial.id}/`, f);
      } else {
        await api.post('expenses/', f);
      }
      onSaved?.();
      nav('/expenses');
    } catch (x) {
      setErr(
        Object.values(x.response?.data || {})
          .flat()
          .join(' ') || 'Unable to save expense'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <div className="grid2">
        <label>
          Expense Title
          <input
            placeholder="e.g., Grocery run, Metro top-up"
            value={f.title}
            onChange={(e) => setF({ ...f, title: e.target.value })}
            required
            minLength="3"
          />
        </label>

        <label>
          Amount (₹)
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={f.amount}
            onChange={(e) => setF({ ...f, amount: e.target.value })}
            required
          />
        </label>

        <label>
          Category
          <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            {CATEGORIES.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>

        <label>
          Payment Method
          <select
            value={f.payment_method}
            onChange={(e) => setF({ ...f, payment_method: e.target.value })}
          >
            {PAYMENTS.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input
            type="date"
            value={f.date}
            onChange={(e) => setF({ ...f, date: e.target.value })}
            required
          />
        </label>

        <label className="wide">
          Notes (optional)
          <textarea
            placeholder="Add any extra context..."
            value={f.notes}
            onChange={(e) => setF({ ...f, notes: e.target.value })}
          />
        </label>
      </div>

      {err && (
        <div className="error" style={{ marginTop: 14 }}>
          {err}
        </div>
      )}

      <div className="actions">
        <button type="button" className="secondary" onClick={() => nav('/expenses')}>
          Cancel
        </button>
        <button className="primary" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Update Expense' : 'Save Expense'}
        </button>
      </div>
    </form>
  );
}
